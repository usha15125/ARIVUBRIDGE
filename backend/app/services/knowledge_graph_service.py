"""Personalized Knowledge Graph relationship engine and service.

Security & scientific invariants:
- Uses ONLY curated database ``concept_prerequisites`` edges (never invents edges).
- Reuses ``get_student_lgf_profile`` so Knowledge Graph and LGF always agree.
- Uses verified JWT identity exclusively; never trusts client-supplied student IDs.
- Handles cycles, missing prerequisite references, and unassessed concepts safely.
- Never fabricates student scores or marks unassessed concepts as mastered/weak.
"""

import logging
from collections import defaultdict, deque
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.assessment import AssessmentQuestion
from app.models.curriculum import Concept, ConceptPrerequisite, Subject, Topic
from app.models.mixins import utc_now
from app.models.user import User
from app.schemas.knowledge_graph import (
    ConceptPathwayResponse,
    ConceptSummaryRef,
    GraphSubjectSummary,
    GraphTopicSummary,
    GraphValidationResponse,
    KnowledgeGraphEdgeResponse,
    KnowledgeGraphNodeResponse,
    KnowledgeGraphResponse,
    MissingPrerequisiteReference,
    PathwayStepResponse,
)
from app.services.lgf_service import LgfServiceError, get_student_lgf_profile

logger = logging.getLogger(__name__)


class KnowledgeGraphServiceError(RuntimeError):
    """Structured service error carrying an HTTP status code."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


@dataclass(frozen=True)
class DirectedEdge:
    """Minimal immutable directed edge: prerequisite -> dependent."""

    source_id: str
    target_id: str


@dataclass(frozen=True)
class GraphAnalysis:
    """Result of cycle detection, topological sort, and root/dependent identification."""

    is_valid_dag: bool
    cycle_node_ids: list[str]
    topological_order: list[str]
    foundational_node_ids: list[str]
    dependent_node_ids: list[str]
    dangling_edges: list[DirectedEdge]


def analyze_directed_graph(
    node_ids: list[str],
    edges: list[DirectedEdge],
) -> GraphAnalysis:
    """Run Kahn's topological sort with deterministic ordering and cycle detection."""
    node_set = set(node_ids)
    in_degree: dict[str, int] = {nid: 0 for nid in node_ids}
    adjacency: dict[str, list[str]] = {nid: [] for nid in node_ids}
    dangling: list[DirectedEdge] = []

    seen_edges: set[tuple[str, str]] = set()
    for edge in edges:
        if edge.source_id not in node_set or edge.target_id not in node_set:
            dangling.append(edge)
            continue
        key = (edge.source_id, edge.target_id)
        if key in seen_edges:
            continue
        seen_edges.add(key)
        adjacency[edge.source_id].append(edge.target_id)
        in_degree[edge.target_id] += 1

    for nid in adjacency:
        adjacency[nid].sort()

    foundational = sorted(nid for nid, deg in in_degree.items() if deg == 0)
    dependents = sorted(nid for nid, deg in in_degree.items() if deg > 0)

    queue: deque[str] = deque(foundational)
    topo_order: list[str] = []

    while queue:
        current = queue.popleft()
        topo_order.append(current)
        for neighbor in adjacency[current]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    if len(topo_order) == len(node_set):
        cycle_nodes: list[str] = []
    else:
        ordered_set = set(topo_order)
        cycle_nodes = sorted(nid for nid in node_ids if nid not in ordered_set)

    return GraphAnalysis(
        is_valid_dag=len(cycle_nodes) == 0,
        cycle_node_ids=cycle_nodes,
        topological_order=topo_order,
        foundational_node_ids=foundational,
        dependent_node_ids=dependents,
        dangling_edges=dangling,
    )


def get_ordered_ancestors(
    target_node_id: str,
    node_ids: list[str],
    edges: list[DirectedEdge],
    topological_order: list[str],
) -> list[str]:
    """Return all ancestor prerequisites safely (cycle-proof) in foundational-first order."""
    node_set = set(node_ids)
    reverse_adj: dict[str, list[str]] = defaultdict(list)
    for edge in edges:
        if edge.source_id in node_set and edge.target_id in node_set:
            reverse_adj[edge.target_id].append(edge.source_id)

    visited: set[str] = set()
    stack: list[str] = [target_node_id]
    ancestors: list[str] = []

    while stack:
        current = stack.pop()
        for prereq_id in sorted(reverse_adj.get(current, [])):
            if prereq_id == target_node_id or prereq_id in visited:
                continue
            visited.add(prereq_id)
            ancestors.append(prereq_id)
            stack.append(prereq_id)

    topo_rank = {nid: idx for idx, nid in enumerate(topological_order)}
    return sorted(ancestors, key=lambda nid: (topo_rank.get(nid, len(topo_rank)), nid))


def _load_curated_graph_inputs(db: Session):
    subjects = list(db.execute(select(Subject).order_by(Subject.id)).scalars().all())
    topics = list(
        db.execute(select(Topic).order_by(Topic.subject_id, Topic.id)).scalars().all()
    )
    concepts = list(
        db.execute(select(Concept).order_by(Concept.subject_id, Concept.id)).scalars().all()
    )
    db_edges = list(
        db.execute(
            select(ConceptPrerequisite).order_by(
                ConceptPrerequisite.prerequisite_concept_id,
                ConceptPrerequisite.dependent_concept_id,
            )
        )
        .scalars()
        .all()
    )
    questions = list(db.execute(select(AssessmentQuestion)).scalars().all())
    return subjects, topics, concepts, db_edges, questions


def get_student_knowledge_graph(
    db: Session,
    student: User,
    *,
    subject_id: str | None = None,
    topic_id: str | None = None,
    search: str | None = None,
) -> KnowledgeGraphResponse:
    """Return the curated knowledge graph enriched with the student's real LGF state."""
    try:
        subjects, topics, concepts, db_edges, questions = _load_curated_graph_inputs(db)
        subject_ids = {s.id for s in subjects}
        if subject_id and subject_id not in subject_ids:
            raise KnowledgeGraphServiceError(404, "Subject not found.")

        lgf_profile = get_student_lgf_profile(db, student)
        lgf_by_concept = {c.concept_id: c for c in lgf_profile.concepts}

        topic_by_id = {t.id: t for t in topics}
        concept_ids_all = [c.id for c in concepts]
        concept_id_set = set(concept_ids_all)

        # Track external prerequisite references from question metadata (never fabricated as DB edges).
        external_refs_by_concept: dict[str, set[str]] = defaultdict(set)
        missing_refs: list[MissingPrerequisiteReference] = []
        seen_missing: set[tuple[str, str, str]] = set()
        for q in questions:
            for pid in q.prerequisite_concept_ids or []:
                cleaned = str(pid).strip()
                if cleaned and cleaned != q.concept_id and cleaned not in concept_id_set:
                    external_refs_by_concept[q.concept_id].add(cleaned)
                    key = (q.concept_id, cleaned, "question_metadata")
                    if key not in seen_missing:
                        seen_missing.add(key)
                        missing_refs.append(
                            MissingPrerequisiteReference(
                                target_concept_id=q.concept_id,
                                missing_prerequisite_id=cleaned,
                                source="question_metadata",
                            )
                        )

        all_directed = [
            DirectedEdge(
                source_id=e.prerequisite_concept_id,
                target_id=e.dependent_concept_id,
            )
            for e in db_edges
        ]
        full_analysis = analyze_directed_graph(concept_ids_all, all_directed)
        for dangling in full_analysis.dangling_edges:
            missing_refs.append(
                MissingPrerequisiteReference(
                    target_concept_id=dangling.target_id,
                    missing_prerequisite_id=dangling.source_id,
                    source="dangling_edge",
                )
            )

        # Compute direct counts from curated valid edges.
        prereq_counts: dict[str, int] = defaultdict(int)
        dep_counts: dict[str, int] = defaultdict(int)
        for e in db_edges:
            if e.prerequisite_concept_id in concept_id_set and e.dependent_concept_id in concept_id_set:
                prereq_counts[e.dependent_concept_id] += 1
                dep_counts[e.prerequisite_concept_id] += 1

        foundational_set = set(full_analysis.foundational_node_ids)
        dependent_set = set(full_analysis.dependent_node_ids)

        normalized_search = search.strip().lower() if search and search.strip() else None

        filtered_concepts = []
        for c in concepts:
            if subject_id and c.subject_id != subject_id:
                continue
            if topic_id and c.topic_id != topic_id:
                continue
            if normalized_search:
                topic_obj = topic_by_id.get(c.topic_id)
                haystack = " ".join(
                    [
                        c.id,
                        *(c.label_i18n or {}).values(),
                        *((c.description_i18n or {}).values()),
                        *((topic_obj.name_i18n if topic_obj else {}).values()),
                    ]
                ).lower()
                if normalized_search not in haystack:
                    continue
            filtered_concepts.append(c)

        visible_ids = {c.id for c in filtered_concepts}
        nodes: list[KnowledgeGraphNodeResponse] = []
        for c in filtered_concepts:
            topic_obj = topic_by_id.get(c.topic_id)
            lgf_item = lgf_by_concept.get(c.id)
            fallback_label = {"en": c.id, "ta": c.id, "hi": c.id}
            desc = (
                dict(c.description_i18n)
                if c.description_i18n
                else dict(topic_obj.description_i18n if topic_obj and topic_obj.description_i18n else fallback_label)
            )
            nodes.append(
                KnowledgeGraphNodeResponse(
                    id=c.id,
                    subject_id=c.subject_id,
                    topic_id=c.topic_id,
                    topic_name=dict(topic_obj.name_i18n if topic_obj else fallback_label),
                    label=dict(c.label_i18n or fallback_label),
                    description=desc,
                    status=lgf_item.status if lgf_item else "not_assessed",
                    confidence=lgf_item.confidence if lgf_item else "none",
                    consistency=lgf_item.consistency if lgf_item else "none",
                    total_attempts=lgf_item.total_attempts if lgf_item else 0,
                    correct_count=lgf_item.correct_count if lgf_item else 0,
                    incorrect_count=lgf_item.incorrect_count if lgf_item else 0,
                    accuracy_percent=lgf_item.accuracy_percent if lgf_item else None,
                    has_sufficient_evidence=lgf_item.has_sufficient_evidence if lgf_item else False,
                    is_foundational=c.id in foundational_set,
                    is_dependent=c.id in dependent_set,
                    prerequisite_count=prereq_counts[c.id],
                    dependent_count=dep_counts[c.id],
                    external_prerequisite_ids=sorted(external_refs_by_concept.get(c.id, set())),
                    last_assessed_at=lgf_item.last_assessed_at if lgf_item else None,
                )
            )

        edges = [
            KnowledgeGraphEdgeResponse(
                id=str(e.id),
                source_id=e.prerequisite_concept_id,
                target_id=e.dependent_concept_id,
                rationale=dict(e.rationale_i18n) if e.rationale_i18n else None,
                source="knowledge_graph",
            )
            for e in db_edges
            if e.prerequisite_concept_id in visible_ids and e.dependent_concept_id in visible_ids
        ]

        visible_topics = [
            GraphTopicSummary(
                id=t.id,
                subject_id=t.subject_id,
                name=dict(t.name_i18n),
                description=dict(t.description_i18n),
            )
            for t in topics
            if not subject_id or t.subject_id == subject_id
        ]

        return KnowledgeGraphResponse(
            student_id=student.id,
            has_real_evidence=lgf_profile.has_real_evidence,
            subjects=[
                GraphSubjectSummary(
                    id=s.id,
                    title=dict(s.title_i18n),
                    description=dict(s.description_i18n),
                )
                for s in subjects
            ],
            topics=visible_topics,
            nodes=nodes,
            edges=edges,
            missing_prerequisite_references=[
                r for r in missing_refs if not subject_id or r.target_concept_id in visible_ids
            ],
            validation=GraphValidationResponse(
                is_valid_dag=full_analysis.is_valid_dag,
                cycle_node_ids=full_analysis.cycle_node_ids,
                topological_order=full_analysis.topological_order,
                foundational_concept_ids=full_analysis.foundational_node_ids,
                dependent_concept_ids=full_analysis.dependent_node_ids,
            ),
            total_concepts=len(nodes),
            total_edges=len(edges),
            generated_at=utc_now(),
        )
    except (KnowledgeGraphServiceError, LgfServiceError) as exc:
        if isinstance(exc, KnowledgeGraphServiceError):
            raise
        raise KnowledgeGraphServiceError(exc.status_code, exc.message) from exc
    except SQLAlchemyError as exc:
        logger.error("Failed to load knowledge graph (%s)", type(exc).__name__)
        raise KnowledgeGraphServiceError(
            503,
            "Unable to load your personalized knowledge graph right now.",
        ) from exc


def get_concept_learning_pathway(
    db: Session,
    student: User,
    concept_id: str,
) -> ConceptPathwayResponse:
    """Compute a personalized prerequisite-first learning pathway for one concept."""
    try:
        graph = get_student_knowledge_graph(db, student)
        node_by_id = {n.id: n for n in graph.nodes}
        target = node_by_id.get(concept_id)
        if target is None:
            raise KnowledgeGraphServiceError(404, "Concept not found.")

        directed = [
            DirectedEdge(source_id=e.source_id, target_id=e.target_id)
            for e in graph.edges
        ]
        all_ids = [n.id for n in graph.nodes]

        def _ref(n: KnowledgeGraphNodeResponse) -> ConceptSummaryRef:
            return ConceptSummaryRef(
                concept_id=n.id,
                concept_label=n.label,
                subject_id=n.subject_id,
                status=n.status,
                confidence=n.confidence,
            )

        direct_prereq_ids = sorted(
            {e.source_id for e in directed if e.target_id == concept_id and e.source_id in node_by_id}
        )
        direct_dep_ids = sorted(
            {e.target_id for e in directed if e.source_id == concept_id and e.target_id in node_by_id}
        )
        direct_prereqs = [_ref(node_by_id[pid]) for pid in direct_prereq_ids]
        direct_deps = [_ref(node_by_id[did]) for did in direct_dep_ids]

        ordered_ancestors = get_ordered_ancestors(
            concept_id,
            all_ids,
            directed,
            graph.validation.topological_order,
        )

        steps: list[PathwayStepResponse] = []
        step_num = 1
        suggested_next: ConceptSummaryRef | None = None

        # Step(s) 1..k: foundational prerequisites that are NOT yet strongly evidenced.
        for anc_id in ordered_ancestors:
            anc = node_by_id[anc_id]
            if anc.status == "strong_evidence":
                continue

            if anc.status == "needs_more_practice":
                kind = "review_prerequisite"
                reason = "prerequisite_needs_practice"
            elif anc.status == "developing":
                kind = "review_prerequisite"
                reason = "prerequisite_developing"
            else:
                kind = "assess_prerequisite"
                reason = "prerequisite_unassessed"

            if suggested_next is None:
                suggested_next = _ref(anc)

            steps.append(
                PathwayStepResponse(
                    step_number=step_num,
                    kind=kind,  # type: ignore[arg-type]
                    concept_id=anc.id,
                    concept_label=anc.label,
                    subject_id=anc.subject_id,
                    topic_id=anc.topic_id,
                    status=anc.status,
                    confidence=anc.confidence,
                    is_target=False,
                    is_confirmed_gap=False,
                    reason=reason,  # type: ignore[arg-type]
                )
            )
            step_num += 1

        # Target concept step
        if target.status == "not_assessed":
            target_kind = "study_concept"
            target_reason = "target_unassessed"
        elif target.status == "needs_more_practice":
            target_kind = "practice_questions"
            target_reason = "target_needs_practice"
        elif target.status == "developing":
            target_kind = "reassess_concept"
            target_reason = "target_developing"
        else:
            target_kind = "advance_to_dependent"
            target_reason = "target_strong"

        if suggested_next is None and target.status != "strong_evidence":
            suggested_next = _ref(target)

        steps.append(
            PathwayStepResponse(
                step_number=step_num,
                kind=target_kind,  # type: ignore[arg-type]
                concept_id=target.id,
                concept_label=target.label,
                subject_id=target.subject_id,
                topic_id=target.topic_id,
                status=target.status,
                confidence=target.confidence,
                is_target=True,
                is_confirmed_gap=False,
                reason=target_reason,  # type: ignore[arg-type]
            )
        )
        step_num += 1

        # If target already has strong evidence, suggest the next dependent concept not yet strong.
        if target.status == "strong_evidence":
            for dep in direct_deps:
                if dep.status != "strong_evidence":
                    if suggested_next is None:
                        suggested_next = dep
                    steps.append(
                        PathwayStepResponse(
                            step_number=step_num,
                            kind="advance_to_dependent",
                            concept_id=dep.concept_id,
                            concept_label=dep.concept_label,
                            subject_id=dep.subject_id,
                            topic_id=node_by_id[dep.concept_id].topic_id,
                            status=dep.status,
                            confidence=dep.confidence,
                            is_target=False,
                            is_confirmed_gap=False,
                            reason="next_dependent",
                        )
                    )
                    break

        return ConceptPathwayResponse(
            student_id=student.id,
            target_concept_id=target.id,
            target_concept_label=target.label,
            target_subject_id=target.subject_id,
            target_status=target.status,
            is_valid_dag=graph.validation.is_valid_dag,
            cycle_detected=not graph.validation.is_valid_dag,
            direct_prerequisites=direct_prereqs,
            direct_dependents=direct_deps,
            suggested_next_concept=suggested_next,
            steps=steps,
            generated_at=utc_now(),
        )
    except KnowledgeGraphServiceError:
        raise
    except SQLAlchemyError as exc:
        logger.error("Failed to build learning pathway (%s)", type(exc).__name__)
        raise KnowledgeGraphServiceError(
            503,
            "Unable to compute learning pathway right now.",
        ) from exc
