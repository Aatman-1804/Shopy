import { z } from 'zod';

const catalogProductSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(1),
  price: z.number().finite().nonnegative(),
}).passthrough();

export async function getCatalogProduct(productId) {
  const response = await fetch(
    `https://dummyjson.com/products/${encodeURIComponent(productId)}`,
    { signal: AbortSignal.timeout(8000) }
  );

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Product catalog request failed (${response.status}).`);
  }

  const result = catalogProductSchema.safeParse(await response.json());

  if (!result.success || String(result.data.id) !== String(productId)) {
    throw new Error('Product catalog returned invalid product data.');
  }

  return result.data;
}