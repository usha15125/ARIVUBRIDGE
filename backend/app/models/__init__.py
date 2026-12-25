"""Central export of all ORM models so Alembic discovers full metadata."""

from app.core.database import Base
from app.models.assessment import (
    AssessmentEvidenceRecord,
    AssessmentQuestion,
    AssessmentSession,
)
from app.models.curriculum import Concept, ConceptPrerequisite, Subject, Topic
from app.models.lgf import LgfConceptSnapshot
from app.models.mentor import KnowledgeEmbedding, MentorConversation, MentorMessage
from app.models.monitoring import (
    AcademicActivity,
    FacultyInterventionNote,
    LearningGoal,
)
from app.models.user import ClassEnrollment, FacultyClass, StudentProfile, User

__all__ = [
    "Base",
    "User",
    "StudentProfile",
    "FacultyClass",
    "ClassEnrollment",
    "Subject",
    "Topic",
    "Concept",
    "ConceptPrerequisite",
    "AssessmentQuestion",
    "AssessmentSession",
    "AssessmentEvidenceRecord",
    "LgfConceptSnapshot",
    "MentorConversation",
    "MentorMessage",
    "KnowledgeEmbedding",
    "AcademicActivity",
    "LearningGoal",
    "FacultyInterventionNote",
]
