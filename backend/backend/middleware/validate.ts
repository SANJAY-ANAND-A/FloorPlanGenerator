import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Generic Zod validation middleware factory.
 * Validates the specified part of the request against the given schema.
 *
 * @example
 * router.post('/generate', validate(GenerateRequestZodSchema), controller)
 */
export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);

    if (!result.success) {
      const formatted = formatZodErrors(result.error);
      res.status(422).json({
        success: false,
        error: 'Validation Error',
        message: 'Request payload did not pass validation',
        details: formatted,
      });
      return;
    }

    // Replace with coerced/defaulted data from Zod
    (req as Record<string, unknown>)[part] = result.data;
    next();
  };
}

/**
 * Formats Zod errors into a developer-friendly array.
 */
function formatZodErrors(error: ZodError): Array<{ path: string; message: string }> {
  return error.errors.map((e) => ({
    path: e.path.join('.') || 'root',
    message: e.message,
  }));
}
