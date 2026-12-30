import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    'Set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before seeding.'
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function fetchJson(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}): ${url}`);
  }

  return response.json();
}

async function insertMissingRows(table, rows, conflictColumn) {
  const batchSize = 100;

  for (let start = 0; start < rows.length; start += batchSize) {
    const batch = rows.slice(start, start + batchSize);
    const { error } = await supabase
      .from(table)
      .upsert(batch, {
        onConflict: conflictColumn,
        ignoreDuplicates: true,
      });

    if (error) {
      throw new Error(`Could not seed ${table}: ${error.message}`);
    }
  }
}

const [categoryData, productData] = await Promise.all([
  fetchJson('https://dummyjson.com/products/categories'),
  fetchJson('https://dummyjson.com/products?limit=0'),
]);

if (!Array.isArray(categoryData) || !Array.isArray(productData.products)) {
  throw new Error('DummyJSON returned an unexpected catalog response.');
}

const categories = categoryData.map(({ slug, name }) => ({ slug, name }));

const products = productData.products.map((product) => ({
  id: product.id,
  title: product.title,
  description: product.description ?? '',
  price: product.price,
  category_slug: product.category,
  thumbnail: product.thumbnail ?? null,
  images: product.images ?? [],
  rating: product.rating ?? null,
  stock: product.stock ?? null,
  discount_percentage: product.discountPercentage ?? null,
}));

await insertMissingRows('categories', categories, 'slug');
await insertMissingRows('products', products, 'id');

console.log(
  `Catalog seed complete: ${categories.length} categories, ${products.length} products checked.`
);