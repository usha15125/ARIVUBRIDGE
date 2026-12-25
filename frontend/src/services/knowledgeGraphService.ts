import { SUBJECT_KNOWLEDGE_GRAPHS } from '../data/knowledgeGraphData'
import type { SubjectId } from '../types/assessment'
import type {
  CycleValidationResult,
  EnrichedGraphNode,
  KnowledgeGraphEdge,
  KnowledgeGraphNode,
  LearningPathStep,
  SubjectKnowledgeGraph,
} from '../types/knowledgeGraph'
import type { LgfAnalysisResult } from '../types/lgf'

/**
 * Future FastAPI integration point:
 *   GET `${import.meta.env.VITE_API_BASE_URL}/api/v1/knowledge-graph/{subjectId}`
 */
export function getSubjectKnowledgeGraph(
  subjectId: SubjectId,
): SubjectKnowledgeGraph {
  return (
    SUBJECT_KNOWLEDGE_GRAPHS.find((graph) => graph.subjectId === subjectId) ??
    SUBJECT_KNOWLEDGE_GRAPHS[0]
  )
}

export function getAllSubjectKnowledgeGraphs(): SubjectKnowledgeGraph[] {
  return SUBJECT_KNOWLEDGE_GRAPHS
}

/**
 * Validates that a directed prerequisite graph is acyclic (DAG) using Kahn's algorithm.
 */
export function validateGraphCycles(
  nodes: KnowledgeGraphNode[],
  edges: KnowledgeGraphEdge[],
): CycleValidationResult {
  const inDegree = new Map<string, number>()
  const adjacency = new Map<string, string[]>()

  for (const node of nodes) {
    inDegree.set(node.id, 0)
    adjacency.set(node.id, [])
  }

  for (const edge of edges) {
    if (!inDegree.has(edge.sourceId) || !inDegree.has(edge.targetId)) continue
    adjacency.get(edge.sourceId)?.push(edge.targetId)
    inDegree.set(edge.targetId, (inDegree.get(edge.targetId) ?? 0) + 1)
  }

  const queue: string[] = []
  for (const [nodeId, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(nodeId)
  }

  const topologicalOrder: string[] = []
  while (queue.length > 0) {
    const current = queue.shift()!
    topologicalOrder.push(current)
    for (const neighbor of adjacency.get(current) ?? []) {
      const nextDeg = (inDegree.get(neighbor) ?? 0) - 1
      inDegree.set(neighbor, nextDeg)
      if (nextDeg === 0) queue.push(neighbor)
    }
  }

  const cycleNodeIds =
    topologicalOrder.length === nodes.length
      ? []
      : nodes
          .map((node) => node.id)
          .filter((id) => !topologicalOrder.includes(id))

  return {
    isValidDag: cycleNodeIds.length === 0,
    cycleNodeIds,
    topologicalOrder,
  }
}

export function attachLgfEvidenceToGraph(
  graph: SubjectKnowledgeGraph,
  lgfAnalysis: LgfAnalysisResult,
): EnrichedGraphNode[] {
  const byConceptId = new Map(
    lgfAnalysis.concepts.map((concept) => [concept.conceptId, concept]),
  )

  return graph.nodes.map((node) => {
    const evidence = byConceptId.get(node.id)
    if (!evidence) {
      return {
        ...node,
        status: 'not_assessed',
        totalAttempts: 0,
        correctCount: 0,
        incorrectCount: 0,
        accuracyPercent: null,
        hasSufficientEvidence: false,
      }
    }

    return {
      ...node,
      status: evidence.status,
      totalAttempts: evidence.totalAttempts,
      correctCount: evidence.correctCount,
      incorrectCount: evidence.incorrectCount,
      accuracyPercent: evidence.accuracyPercent,
      hasSufficientEvidence: evidence.hasSufficientEvidence,
    }
  })
}

export function getDirectPrerequisites(
  nodeId: string,
  nodes: EnrichedGraphNode[],
  edges: KnowledgeGraphEdge[],
): EnrichedGraphNode[] {
  const prereqIds = new Set(
    edges.filter((edge) => edge.targetId === nodeId).map((edge) => edge.sourceId),
  )
  return nodes.filter((node) => prereqIds.has(node.id))
}

export function getDirectDependents(
  nodeId: string,
  nodes: EnrichedGraphNode[],
  edges: KnowledgeGraphEdge[],
): EnrichedGraphNode[] {
  const dependentIds = new Set(
    edges.filter((edge) => edge.sourceId === nodeId).map((edge) => edge.targetId),
  )
  return nodes.filter((node) => dependentIds.has(node.id))
}

/**
 * Returns all ancestor prerequisite IDs in prerequisite-first topological order.
 */
export function getOrderedPrerequisiteChain(
  targetNodeId: string,
  nodes: EnrichedGraphNode[],
  edges: KnowledgeGraphEdge[],
): EnrichedGraphNode[] {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]))
  const ancestors = new Set<string>()
  const stack = [targetNodeId]

  while (stack.length > 0) {
    const current = stack.pop()!
    for (const edge of edges) {
      if (edge.targetId === current && !ancestors.has(edge.sourceId)) {
        ancestors.add(edge.sourceId)
        stack.push(edge.sourceId)
      }
    }
  }

  const { topologicalOrder } = validateGraphCycles(nodes, edges)
  return topologicalOrder
    .filter((id) => ancestors.has(id))
    .map((id) => nodeMap.get(id)!)
    .filter(Boolean)
}

/**
 * Generates a cautious, graph-derived learning sequence for the chosen target concept.
 */
export function buildLearningPath(
  targetNodeId: string,
  nodes: EnrichedGraphNode[],
  edges: KnowledgeGraphEdge[],
): LearningPathStep[] {
  const targetNode = nodes.find((node) => node.id === targetNodeId)
  if (!targetNode) return []

  const prereqChain = getOrderedPrerequisiteChain(targetNodeId, nodes, edges)
  const steps: LearningPathStep[] = []
  let stepNumber = 1

  for (const prereq of prereqChain) {
    if (prereq.status !== 'strong_evidence') {
      steps.push({
        stepNumber: stepNumber++,
        kind: 'review_prerequisite',
        conceptId: prereq.id,
        conceptLabel: prereq.label,
        subjectId: prereq.subjectId,
        status: prereq.status,
        isTarget: false,
      })
    }
  }

  steps.push({
    stepNumber: stepNumber++,
    kind: 'study_concept',
    conceptId: targetNode.id,
    conceptLabel: targetNode.label,
    subjectId: targetNode.subjectId,
    status: targetNode.status,
    isTarget: true,
  })

  steps.push({
    stepNumber: stepNumber++,
    kind: 'practice_questions',
    conceptId: targetNode.id,
    conceptLabel: targetNode.label,
    subjectId: targetNode.subjectId,
    status: targetNode.status,
    isTarget: true,
  })

  steps.push({
    stepNumber: stepNumber++,
    kind: 'reassess_concept',
    conceptId: targetNode.id,
    conceptLabel: targetNode.label,
    subjectId: targetNode.subjectId,
    status: targetNode.status,
    isTarget: true,
  })

  return steps
}
