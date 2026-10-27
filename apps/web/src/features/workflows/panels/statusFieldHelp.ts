// Shared by the Add Status and Edit Status panels so both explain the settings the same way.
export const STATUS_FIELD_HELP = {
  category: 'Groups and colors the status. Automations can match it, but it does not mark work as done.',
  initial: 'New issues start here. Only one status per workflow can be initial.',
  terminal: 'Counts as done for sprints, velocity, dashboards, and epic progress.',
} as const;

// A new status starts with no transitions, so issues cannot reach or leave it until some are drawn.
export const NEW_STATUS_TRANSITION_HELP =
  'Issues only move along transitions, and a new status has none. To add one, drag from a dot on the edge of a status to another status.';
