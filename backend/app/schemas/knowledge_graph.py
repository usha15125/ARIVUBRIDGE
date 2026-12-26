"""Safe Pydantic v2 schemas for the Personalized Knowledge Graph API."""

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

from app.schemas.lgf import EvidenceConfidence, EvidenceConsistency, LgfConceptStatus

PathwayStepKind = Literal[
    "review_prerequisite",
    "assess_prerequisite",
    "study_concept",
    "practice_questions",
    "reassess_concept",
    "advance_to_dependent",
]


class GraphSubjectSummary(BaseModel):
    id: str
    title: dict[str, str]
    description: dict[str, str]


class GraphTopicSummary(BaseModel):
    id: str
    subject_id: str
    name: dict[str, str]
    description: dict[str, str]


class KnowledgeGraphNodeResponse(BaseModel):
    id: str
    subject_id: str
    topic_id: str
    topic_name: dict[str, str]
    label: dict[str, str]
    description: dict[str, str]
    status: LgfConceptStatus
    confidence: EvidenceConfidence
    consistency: EvidenceConsistency
    total_attempts: int
    correct_count: int
    incorrect_count: int
    accuracy_percent: Optional[float] = None
    has_sufficient_evidence: bool
    is_foundational: bool
    is_dependent: bool
    prerequisite_count: int
    dependent_count: int
    external_prerequisite_ids: list[str] = Field(default_factory=list)
    last_assessed_at: Optional[datetime] = None


class KnowledgeGraphEdgeResponse(BaseModel):
    id: str
    source_id: str
    target_id: str
    rationale: Optional[dict[str, str]] = None
    source: Literal["knowledge_graph"] = "knowledge_graph"


class MissingPrerequisiteReference(BaseModel):
    target_concept_id: str
    missing_prerequisite_id: str
    source: Literal["question_metadata", "dangling_edge"]


class GraphValidationResponse(BaseModel):
    is_valid_dag: bool
    cycle_node_ids: list[str] = Field(default_factory=list)
    topological_order: list[str] = Field(default_factory=list)
    foundational_concept_ids: list[str] = Field(default_factory=list)
    dependent_concept_ids: list[str] = Field(default_factory=list)


class KnowledgeGraphResponse(BaseModel):
    student_id: uuid.UUID
    has_real_evidence: bool
    subjects: list[GraphSubjectSummary] = Field(default_factory=list)
    topics: list[GraphTopicSummary] = Field(default_factory=list)
    nodes: list[KnowledgeGraphNodeResponse] = Field(default_factory=list)
    edges: list[KnowledgeGraphEdgeResponse] = Field(default_factory=list)
    missing_prerequisite_references: list[MissingPrerequisiteReference] = Field(
        default_factory=list
    )
    validation: GraphValidationResponse
    total_concepts: int
    total_edges: int
    generated_at: datetime


class PathwayStepResponse(BaseModel):
    step_number: int
    kind: PathwayStepKind
    concept_id: str
    concept_label: dict[str, str]
    subject_id: str
    topic_id: str
    status: LgfConceptStatus
    confidence: EvidenceConfidence
    is_target: bool
    is_confirmed_gap: bool = False
    reason: Literal[
        "prerequisite_needs_practice",
        "prerequisite_developing",
        "prerequisite_unassessed",
        "target_unassessed",
        "target_needs_practice",
        "target_developing",
        "target_strong",
        "next_dependent",
    ]


class ConceptSummaryRef(BaseModel):
    concept_id: str
    concept_label: dict[str, str]
    subject_id: str
    status: LgfConceptStatus
    confidence: EvidenceConfidence


class ConceptPathwayResponse(BaseModel):
    student_id: uuid.UUID
    target_concept_id: str
    target_concept_label: dict[str, str]
    target_subject_id: str
    target_status: LgfConceptStatus
    is_valid_dag: bool
    cycle_detected: bool
    direct_prerequisites: list[ConceptSummaryRef] = Field(default_factory=list)
    direct_dependents: list[ConceptSummaryRef] = Field(default_factory=list)
    suggested_next_concept: Optional[ConceptSummaryRef] = None
    steps: list[PathwayStepResponse] = Field(default_factory=list)
    generated_at: datetime
