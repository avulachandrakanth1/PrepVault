/** Codes the frontend is allowed to react to. The message is for people, the code is for programs. */
export type ErrorCode =
  | 'FORBIDDEN'
  | 'INTERNAL_ERROR'
  | 'INVALID_JSON'
  | 'NOT_FOUND'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'SERVER_STARTING'
  | 'UNAUTHENTICATED';

/** Every failed API call returns this shape. */
export interface ApiErrorBody {
  error: { code: ErrorCode; message: string };
}
