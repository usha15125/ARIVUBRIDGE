"""Strict insert-only, idempotent seeder for the ARIVUBRIDGE 15-question bank.

Safety guarantees:
- NEVER overwrites, updates, or deletes existing subjects, topics, concepts,
  prerequisite edges, or assessment questions.
- If an existing record differs from the JSON file, its ID is reported in
  ``conflicts`` and the existing database row is left untouched.
- Runs inside a single database transaction (rolls back on any error).
- Never touches users, student_profiles, sessions, or evidence records.

Run from backend/ with .venv active:
    python -m app.scripts.seed_assessment_bank
"""

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_session_factory
from app.models.assessment import AssessmentQuestion
from app.models.curriculum import Concept, ConceptPrerequisite, Subject, Topic

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "assessment_question_bank.json"


@dataclass(frozen=True)
class SeedSummary:
    subjects_added: int
    topics_added: int
    concepts_added: int
    prerequisites_added: int
    questions_added: int
    skipped_existing: int
    conflicts: list[str] = field(default_factory=list)


def load_question_bank_json() -> dict[str, Any]:
    """Load the exported verbatim frontend question bank JSON."""
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def seed_assessment_bank(db: Session, bank: dict[str, Any] | None = None) -> SeedSummary:
    """Insert missing curriculum and question records without overwriting existing ones."""
    data = bank if bank is not None else load_question_bank_json()

    subjects_added = 0
    topics_added = 0
    concepts_added = 0
    prerequisites_added = 0
    questions_added = 0
    skipped_existing = 0
    conflicts: list[str] = []

    try:
        for subj in data["subjects"]:
            existing = db.get(Subject, subj["id"])
            expected_minutes = int(subj.get("estimatedMinutes", 15))
            if existing is None:
                db.add(
                    Subject(
                        id=subj["id"],
                        title_i18n=subj["title"],
                        description_i18n=subj["description"],
                        estimated_minutes=expected_minutes,
                    )
                )
                subjects_added += 1
            else:
                skipped_existing += 1
                if (
                    existing.title_i18n != subj["title"]
                    or existing.description_i18n != subj["description"]
                    or existing.estimated_minutes != expected_minutes
                ):
                    conflicts.append(f"subjects:{subj['id']}")

        db.flush()

        for topic in data["topics"]:
            existing = db.get(Topic, topic["id"])
            if existing is None:
                db.add(
                    Topic(
                        id=topic["id"],
                        subject_id=topic["subjectId"],
                        name_i18n=topic["name"],
                        description_i18n=topic["description"],
                    )
                )
                topics_added += 1
            else:
                skipped_existing += 1
                if (
                    existing.subject_id != topic["subjectId"]
                    or existing.name_i18n != topic["name"]
                    or existing.description_i18n != topic["description"]
                ):
                    conflicts.append(f"topics:{topic['id']}")

        db.flush()

        known_concept_ids: set[str] = set()
        for q in data["questions"]:
            cid = q["conceptId"]
            known_concept_ids.add(cid)
            existing_concept = db.get(Concept, cid)
            if existing_concept is None:
                db.add(
                    Concept(
                        id=cid,
                        subject_id=q["subjectId"],
                        topic_id=q["topicId"],
                        label_i18n=q["conceptLabel"],
                        description_i18n=None,
                    )
                )
                concepts_added += 1
            else:
                skipped_existing += 1
                if (
                    existing_concept.subject_id != q["subjectId"]
                    or existing_concept.topic_id != q["topicId"]
                    or existing_concept.label_i18n != q["conceptLabel"]
                ):
                    conflicts.append(f"concepts:{cid}")

        db.flush()

        # Insert missing directed prerequisite edges for internal concept-to-concept links.
        for q in data["questions"]:
            target_id = q["conceptId"]
            for prereq_id in q.get("prerequisiteConceptIds", []):
                if prereq_id not in known_concept_ids or prereq_id == target_id:
                    continue
                exists = db.execute(
                    select(ConceptPrerequisite.id).where(
                        ConceptPrerequisite.prerequisite_concept_id == prereq_id,
                        ConceptPrerequisite.dependent_concept_id == target_id,
                    )
                ).scalar_one_or_none()
                if exists is None:
                    db.add(
                        ConceptPrerequisite(
                            prerequisite_concept_id=prereq_id,
                            dependent_concept_id=target_id,
                            rationale_i18n=None,
                        )
                    )
                    prerequisites_added += 1
                else:
                    skipped_existing += 1

        # Insert missing questions verbatim; NEVER overwrite existing rows.
        for q in data["questions"]:
            existing_q = db.get(AssessmentQuestion, q["id"])
            prereqs = list(q.get("prerequisiteConceptIds", []))
            if existing_q is None:
                db.add(
                    AssessmentQuestion(
                        id=q["id"],
                        subject_id=q["subjectId"],
                        topic_id=q["topicId"],
                        concept_id=q["conceptId"],
                        difficulty=q["difficulty"],
                        prompt_i18n=q["prompt"],
                        options_i18n=q["options"],
                        correct_option_id=q["correctOptionId"],
                        explanation_i18n=q["explanation"],
                        prerequisite_concept_ids=prereqs,
                        is_demo=False,
                    )
                )
                questions_added += 1
            else:
                skipped_existing += 1
                if (
                    existing_q.subject_id != q["subjectId"]
                    or existing_q.topic_id != q["topicId"]
                    or existing_q.concept_id != q["conceptId"]
                    or existing_q.difficulty != q["difficulty"]
                    or existing_q.prompt_i18n != q["prompt"]
                    or existing_q.options_i18n != q["options"]
                    or existing_q.correct_option_id != q["correctOptionId"]
                    or existing_q.explanation_i18n != q["explanation"]
                    or list(existing_q.prerequisite_concept_ids or []) != prereqs
                ):
                    conflicts.append(f"assessment_questions:{q['id']}")

        db.commit()
    except Exception:
        db.rollback()
        raise

    return SeedSummary(
        subjects_added=subjects_added,
        topics_added=topics_added,
        concepts_added=concepts_added,
        prerequisites_added=prerequisites_added,
        questions_added=questions_added,
        skipped_existing=skipped_existing,
        conflicts=sorted(set(conflicts)),
    )


def main() -> None:
    session_factory = get_session_factory()
    with session_factory() as db:
        summary = seed_assessment_bank(db)
        print(
            "Assessment bank seed finished (insert-only):",
            f"subjects_added={summary.subjects_added}",
            f"topics_added={summary.topics_added}",
            f"concepts_added={summary.concepts_added}",
            f"prerequisites_added={summary.prerequisites_added}",
            f"questions_added={summary.questions_added}",
            f"skipped_existing={summary.skipped_existing}",
            f"conflicts_count={len(summary.conflicts)}",
        )
        if summary.conflicts:
            print("Skipped conflicting IDs (preserved untouched):", ", ".join(summary.conflicts))


if __name__ == "__main__":
    main()
