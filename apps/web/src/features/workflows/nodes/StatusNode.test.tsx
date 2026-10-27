// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ReactFlowProvider } from '@xyflow/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { ComponentProps } from 'react';
import type { WorkflowStatus, WorkflowTransition } from '@weaver/shared';
import { StatusNode } from './StatusNode';
import { findTransitionGaps } from '../utils/transitionGaps';

function status(id: string, name: string, overrides: Partial<WorkflowStatus> = {}): WorkflowStatus {
  return {
    id,
    workflowId: 'workflow-1',
    name,
    category: 'in_progress',
    color: '#F59E0B',
    isInitial: false,
    isTerminal: false,
    position: 0,
    ...overrides,
  };
}

function transition(id: string, fromStatusId: string, toStatusId: string): WorkflowTransition {
  return {
    id,
    workflowId: 'workflow-1',
    fromStatusId,
    toStatusId,
    name: id,
    conditions: [],
    validators: [],
    postFunctions: [],
  };
}

// The default workflow, as seeded for a new tenant.
const todo = status('todo', 'To Do', { category: 'todo', isInitial: true });
const inProgress = status('in-progress', 'In Progress');
const done = status('done', 'Done', { category: 'done', isTerminal: true });
const testing = status('testing', 'Testing');
const defaultTransitions = [
  transition('start-progress', todo.id, inProgress.id),
  transition('done', inProgress.id, done.id),
  transition('reopen', done.id, todo.id),
];

function renderStatusNode(node: WorkflowStatus, transitions: WorkflowTransition[]) {
  const props = {
    id: node.id,
    type: 'status',
    data: { status: node, gaps: findTransitionGaps(node, transitions) },
    selected: false,
    dragging: false,
    zIndex: 0,
    selectable: true,
    deletable: true,
    draggable: true,
    isConnectable: true,
    positionAbsoluteX: 0,
    positionAbsoluteY: 0,
  } satisfies ComponentProps<typeof StatusNode>;
  render(
    <ReactFlowProvider>
      <StatusNode {...props} />
    </ReactFlowProvider>,
  );
}

describe('status transition gaps', () => {
  afterEach(cleanup);

  it('finds no gaps in the default workflow', () => {
    for (const node of [todo, inProgress, done]) {
      expect(findTransitionGaps(node, defaultTransitions)).toEqual({ noWayIn: false, noWayOut: false });
    }
  });

  it('does not ask the initial status for a way in or a terminal status for a way out', () => {
    const oneWay = [transition('start-progress', todo.id, inProgress.id), transition('done', inProgress.id, done.id)];

    expect(findTransitionGaps(todo, oneWay)).toEqual({ noWayIn: false, noWayOut: false });
    expect(findTransitionGaps(done, oneWay)).toEqual({ noWayIn: false, noWayOut: false });
  });

  it('ignores a transition from a status back to itself', () => {
    expect(findTransitionGaps(testing, [...defaultTransitions, transition('retest', testing.id, testing.id)])).toEqual({
      noWayIn: true,
      noWayOut: true,
    });
  });

  it('flags a newly added status as having no transitions', () => {
    renderStatusNode(testing, defaultTransitions);

    const badge = screen.getByText('No transitions');
    expect(badge).toBeVisible();
    expect(badge).toHaveAttribute('title', expect.stringContaining('cannot reach or leave'));
  });

  it('flags a status that issues can reach but not leave', () => {
    renderStatusNode(testing, [...defaultTransitions, transition('ready-for-testing', inProgress.id, testing.id)]);

    expect(screen.getByText('No way out')).toBeVisible();
    expect(screen.queryByText('No transitions')).not.toBeInTheDocument();
  });

  it('flags a status that issues can leave but not reach', () => {
    renderStatusNode(testing, [...defaultTransitions, transition('passed', testing.id, done.id)]);

    expect(screen.getByText('No way in')).toBeVisible();
  });

  it('shows no flag once a status has a way in and a way out', () => {
    renderStatusNode(testing, [
      ...defaultTransitions,
      transition('ready-for-testing', inProgress.id, testing.id),
      transition('passed', testing.id, done.id),
    ]);

    expect(screen.getByText('Testing')).toBeVisible();
    for (const label of ['No transitions', 'No way in', 'No way out']) {
      expect(screen.queryByText(label)).not.toBeInTheDocument();
    }
  });
});
