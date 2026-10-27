import { useMemo } from 'react';
import type { Node } from '@xyflow/react';
import type { WorkflowStatus, WorkflowTransition } from '@weaver/shared';
import { autoLayout } from '../utils/autoLayout';
import { findTransitionGaps, type TransitionGaps } from '../utils/transitionGaps';

export interface StatusNodeData extends Record<string, unknown> {
  status: WorkflowStatus;
  gaps: TransitionGaps;
}

export function useWorkflowNodes(
  statuses: WorkflowStatus[],
  transitions: WorkflowTransition[],
  savedPositions: Record<string, { x: number; y: number }> | null,
): Node<StatusNodeData>[] {
  return useMemo(() => {
    const layoutPositions =
      savedPositions && Object.keys(savedPositions).length > 0
        ? savedPositions
        : autoLayout(statuses);

    return statuses.map((status) => ({
      id: status.id,
      type: 'status',
      position: layoutPositions[status.id] ?? { x: 0, y: 0 },
      data: { status, gaps: findTransitionGaps(status, transitions) },
    }));
  }, [statuses, transitions, savedPositions]);
}
