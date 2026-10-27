import type { WorkflowStatus, WorkflowTransition } from '@weaver/shared';

export interface TransitionGaps {
  noWayIn: boolean;
  noWayOut: boolean;
}

// Issues only change status along a transition from their current status.
// New issues start in the initial status, so it needs no way in, and a terminal
// status can be a deliberate end point, so it needs no way out.
export function findTransitionGaps(
  status: WorkflowStatus,
  transitions: WorkflowTransition[],
): TransitionGaps {
  // A transition back to the same status neither brings issues in nor lets them out.
  const links = transitions.filter((t) => t.fromStatusId !== t.toStatusId);
  return {
    noWayIn: !status.isInitial && !links.some((t) => t.toStatusId === status.id),
    noWayOut: !status.isTerminal && !links.some((t) => t.fromStatusId === status.id),
  };
}
