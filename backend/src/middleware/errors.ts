import type { ErrorRequestHandler, RequestHandler } from 'express';
import { HttpError } from '../lib/http-error.js';

// Every API error has the same shape, so the frontend needs only one way to read it.
const errorBody = (message: string, fields?: Record<string, string>) => ({
  error: { message, ...(fields && { fields }) },
});

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json(errorBody('Route not found'));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json(errorBody(error.message, error.fields));
    return;
  }
  // express.json() marks a body it cannot parse with this type.
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json(errorBody('Request body is not valid JSON'));
    return;
  }
  if (error?.type === 'entity.too.large') {
    res.status(413).json(errorBody('Request body is too large'));
    return;
  }
  // Unexpected: log for the operator, reveal nothing to the client.
  console.error(error);
  res.status(500).json(errorBody('Something went wrong'));
};
