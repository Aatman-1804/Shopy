import { z } from 'zod';
import { ApiError } from './errors.js';

const productIdSchema = z
  .union([
    z.number().int().positive(),
    z.string().regex(/^[1-9]\d*$/),
  ])
  .transform(String);

const quantitySchema = z.number().int().positive();

export const requestSchemas = {
  noBody: z.union([z.undefined(), z.object({}).strict()]),
  noQuery: z.object({}).strict(),

  productParams: z.object({
    productId: z.string().regex(/^[1-9]\d*$/),
  }).strict(),

  addCartBody: z.object({
    productId: productIdSchema,
    quantity: quantitySchema,
  }).strict(),

  changeQuantityBody: z.object({
    quantity: z.number().int().nonnegative(),
  }).strict(),

  addWishlistBody: z.object({
    productId: productIdSchema,
  }).strict(),
};

export function validateRequest(schemas) {
  return (req, res, next) => {
    const validated = {};

    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part]);

      if (!result.success) {
        return next(
          new ApiError(
            400,
            'VALIDATION_ERROR',
            'Request validation failed.',
            result.error.issues.map((issue) => ({
              path: issue.path.join('.'),
              message: issue.message,
            }))
          )
        );
      }

      validated[part] = result.data;
    }

    req.validated = validated;
    next();
  };
}