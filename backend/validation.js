import { z } from 'zod';
import { ApiError } from './errors.js';

const productIdSchema = z
  .union([
    z.number().int().positive(),
    z.string().regex(/^[1-9]\d*$/),
  ])
  .transform(String);

const quantitySchema = z.number().int().positive();

const categorySlug = z.string().regex(/^[a-z0-9-]+$/);
const pageQuery = z.string()
  .regex(/^[1-9]\d{0,5}$/)
  .optional()
  .transform((value) => Number(value ?? 1));
const limitQuery = z.string()
  .regex(/^[1-9]\d{0,2}$/)
  .optional()
  .transform((value) => Number(value ?? 12))
  .pipe(z.number().max(100));

const categoriesQuery = z
  .union([categorySlug, z.array(categorySlug)])
  .optional()
  .transform((value) => value === undefined ? [] : Array.isArray(value) ? value : [value]);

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

export const productsQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: categoriesQuery,
  sort: z.enum([
    'default',
    'price-asc',
    'price-desc',
    'discount-desc',
    'rating-desc',
    'title-asc',
  ]).default('default'),
  page: pageQuery,
  limit: limitQuery,
}).strict();

export const catalogProductParams = z.object({
  id: z.string().regex(/^[1-9]\d*$/),
}).strict();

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