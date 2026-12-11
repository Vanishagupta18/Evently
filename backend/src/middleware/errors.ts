import type { ErrorRequestHandler, RequestHandler } from 'express';

// Every API error has the same shape, so the frontend needs only one way to read it.
const errorBody = (message: string) => ({ error: { message } });

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json(errorBody('Route not found'));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  // express.json() marks a body it cannot parse with this type.
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json(errorBody('Request body is not valid JSON'));
    return;
  }
  next(error);
};
