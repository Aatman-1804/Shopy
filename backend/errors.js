const validStatuses = new Set([400, 401, 404, 500]);

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = validStatuses.has(status) ? status : 500;
    this.code = code;
    this.details = details;
  }
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const isInvalidJson = error?.type === 'entity.parse.failed';
  const apiError = error instanceof ApiError ? error : null;
  const status = apiError?.status ?? (isInvalidJson ? 400 : 500);
  const responseError =
    status === 500
      ? {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'An unexpected server error occurred.',
        }
      : {
          code: apiError?.code ?? 'INVALID_JSON',
          message: apiError?.message ?? 'Request body must be valid JSON.',
          ...(apiError?.details ? { details: apiError.details } : {}),
        };

  if (status === 500) console.error(error);

  return res.status(status).json({ error: responseError });
}
