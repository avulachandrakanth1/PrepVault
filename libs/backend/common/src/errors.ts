import type { ApiErrorBody, ErrorCode } from '@prepvault/contracts';
import type { ErrorRequestHandler, RequestHandler } from 'express';

/** An expected failure that is safe to describe to the caller. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export function errorBody(code: ErrorCode, message: string): ApiErrorBody {
  return { error: { code, message } };
}

export const notFoundHandler: RequestHandler = () => {
  throw new AppError(404, 'NOT_FOUND', 'This address does not exist.');
};

/** Express recognises an error handler by its four parameters, so `_next` must stay. */
export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const known = toAppError(error);
  if (known) {
    res.status(known.status).json(errorBody(known.code, known.message));
    return;
  }
  req.log.error({ err: error }, 'Unexpected error');
  res.status(500).json(errorBody('INTERNAL_ERROR', 'Something went wrong. Please try again.'));
};

function toAppError(error: unknown): AppError | undefined {
  if (error instanceof AppError) return error;

  // Errors thrown by express.json().
  const type = (error as { type?: string } | null)?.type;
  if (type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'The request body is not valid JSON.');
  }
  if (type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'The request is too large.');
  }
  return undefined;
}
