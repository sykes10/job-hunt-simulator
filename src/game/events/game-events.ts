export type GameEvent =
  | { type: 'job-applied'; jobId: string }
  | { type: 'assignment-submitted'; assignmentId: string }
