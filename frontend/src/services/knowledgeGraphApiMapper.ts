import { SUBJECT_KNOWLEDGE_GRAPHS } from '../data/knowledgeGraphData'
import type {
  EnrichedGraphNode,
  KnowledgeGraphEdge,
  LearningPathStep,
  LearningPathStepKind,
} from '../types/knowledgeGraph'
import type {
  ApiConceptPathwayResponse,
  ApiKnowledgeGraphEdge,
  ApiKnowledgeGraphNode,
} from '../types/knowledgeGraphApi'

const CURATED_COORDS = new Map<string, { x: number; y: number }>()
for (const graph of SUBJECT_KNOWLEDGE_GRAPHS) {
  for (const node of graph.nodes) {
    if (!CURATED_COORDS.has(node.id)) {
      CURATED_COORDS.set(node.id, { x: node.x, y: node.y })
    }
  }
}

export interface LaidOutGraph {
  viewBoxWidth: number
  viewBoxHeight: number
  nodes: EnrichedGraphNode[]
  edges: KnowledgeGraphEdge[]
}

/**
 * Assigns readable non-overlapping SVG coordinates to live PostgreSQL nodes.
 * Uses curated coordinates for existing concepts when all visible nodes match,
 * and falls back to deterministic topological layers otherwise.
 */
export function layoutApiKnowledgeGraph(
  apiNodes: ApiKnowledgeGraphNode[],
  apiEdges: ApiKnowledgeGraphEdge[],
): LaidOutGraph {
  const edges: KnowledgeGraphEdge[] = apiEdges.map((edge) => ({
    id: edge.id,
    sourceId: edge.source_id,
    targetId: edge.target_id,
    rationale: edge.rationale ?? {
      en: 'Curated prerequisite relationship from PostgreSQL.',
      ta: 'PostgreSQL-இல் உள்ள முன்நிபந்தனைத் தொடர்பு.',
      hi: 'PostgreSQL से लिया गया पूर्वापेक्षा संबंध।',
    },
  }))

  if (apiNodes.length === 0) {
    return { viewBoxWidth: 920, viewBoxHeight: 360, nodes: [], edges: [] }
  }

  // Compute topological depth (longest path from root) for clean left-to-right layers.
  const nodeIds = new Set(apiNodes.map((n) => n.id))
  const inDegree = new Map<string, number>()
  const adj = new Map<string, string[]>()
  for (const node of apiNodes) {
    inDegree.set(node.id, 0)
    adj.set(node.id, [])
  }
  for (const edge of edges) {
    if (!nodeIds.has(edge.sourceId) || !nodeIds.has(edge.targetId)) continue
    adj.get(edge.sourceId)?.push(edge.targetId)
    inDegree.set(edge.targetId, (inDegree.get(edge.targetId) ?? 0) + 1)
  }

  const depth = new Map<string, number>()
  const queue: string[] = []
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) {
      depth.set(id, 0)
      queue.push(id)
    }
  }
  while (queue.length > 0) {
    const curr = queue.shift()!
    const currDepth = depth.get(curr) ?? 0
    for (const next of adj.get(curr) ?? []) {
      depth.set(next, Math.max(depth.get(next) ?? 0, currDepth + 1))
      const nextDeg = (inDegree.get(next) ?? 0) - 1
      inDegree.set(next, nextDeg)
      if (nextDeg === 0) queue.push(next)
    }
  }

  const columns = new Map<number, ApiKnowledgeGraphNode[]>()
  for (const node of apiNodes) {
    const col = depth.get(node.id) ?? 0
    const bucket = columns.get(col) ?? []
    bucket.push(node)
    columns.set(col, bucket)
  }

  const colCount = Math.max(columns.size, 1)
  const maxRows = Math.max(
    ...[...columns.values()].map((bucket) => bucket.length),
    1,
  )

  const colSpacing = 290
  const rowSpacing = 128
  const padX = 160
  const padY = 92

  const viewBoxWidth = Math.max(920, padX * 2 + (colCount - 1) * colSpacing)
  const viewBoxHeight = Math.max(380, padY * 2 + (maxRows - 1) * rowSpacing)

  const allHaveCurated =
    apiNodes.length >= 3 &&
    apiNodes.every((n) => CURATED_COORDS.has(n.id)) &&
    new Set(apiNodes.map((n) => n.subject_id)).size === 1

  const nodes: EnrichedGraphNode[] = []
  const sortedCols = [...columns.keys()].sort((a, b) => a - b)

  for (const col of sortedCols) {
    const bucket = columns.get(col) ?? []
    const colHeight = (bucket.length - 1) * rowSpacing
    const startY = (viewBoxHeight - colHeight) / 2
    const x =
      colCount === 1
        ? viewBoxWidth / 2
        : padX + (col / Math.max(colCount - 1, 1)) * (viewBoxWidth - padX * 2)

    bucket.forEach((node, rowIdx) => {
      const curated = allHaveCurated ? CURATED_COORDS.get(node.id) : undefined
      nodes.push({
        id: node.id,
        subjectId: node.subject_id,
        topicId: node.topic_id,
        topicName: node.topic_name,
        label: node.label,
        topicDescription: node.description,
        x: curated ? curated.x : Math.round(x),
        y: curated ? curated.y : Math.round(startY + rowIdx * rowSpacing),
        status: node.status,
        confidence: node.confidence,
        totalAttempts: node.total_attempts,
        correctCount: node.correct_count,
        incorrectCount: node.incorrect_count,
        accuracyPercent: node.accuracy_percent,
        hasSufficientEvidence: node.has_sufficient_evidence,
        isFoundational: node.is_foundational,
        externalPrerequisiteIds: node.external_prerequisite_ids,
      })
    })
  }

  return { viewBoxWidth, viewBoxHeight, nodes, edges }
}

export function mapApiPathwayToSteps(
  pathway: ApiConceptPathwayResponse,
): LearningPathStep[] {
  const kindMap: Record<ApiConceptPathwayResponse['steps'][number]['kind'], LearningPathStepKind> = {
    review_prerequisite: 'review_prerequisite',
    assess_prerequisite: 'assess_prerequisite',
    study_concept: 'study_concept',
    practice_questions: 'practice_questions',
    reassess_concept: 'reassess_concept',
    advance_to_dependent: 'study_concept',
  }

  return pathway.steps.map((step) => ({
    stepNumber: step.step_number,
    kind: kindMap[step.kind],
    conceptId: step.concept_id,
    conceptLabel: step.concept_label,
    subjectId: step.subject_id,
    status: step.status,
    isTarget: step.is_target,
  }))
}
