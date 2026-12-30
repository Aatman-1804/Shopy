import express from 'express';
import { createClient } from '@supabase/supabase-js';
import {
  requestSchemas,
  productsQuery,
  catalogProductParams,
  validateRequest,
} from './validation.js';
import { getCatalogProduct } from './catalog.js';
import { ApiError, errorHandler } from './errors.js';

const app = express();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables.');
}

app.use(express.json());
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

function createSupabaseClient(accessToken) {
  return createClient(supabaseUrl, supabaseKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

const catalogSupabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function requireSupabaseUser(req, res, next) {
  const authorization = req.get('authorization') ?? '';

  if (!authorization.startsWith('Bearer ')) {
    return next(
      new ApiError(401, 'UNAUTHORIZED', 'Please log in first.')
    );
  }

  const accessToken = authorization.slice('Bearer '.length).trim();
  const supabase = createSupabaseClient(accessToken);

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(accessToken);

  if (error || !user) {
    return next(
      new ApiError(401, 'UNAUTHORIZED', 'Your login session is invalid.')
    );
  }

  req.userId = user.id;
  req.supabase = supabase;
  next();
}

app.use('/api/cart', requireSupabaseUser);
app.use('/api/orders', requireSupabaseUser);
app.use('/api/wishlist', requireSupabaseUser);

function formatCart(rows) {
  return rows
    .sort((first, second) =>
      first.created_at.localeCompare(second.created_at)
    )
    .map((item) => ({
      id: item.product_id,
      title: item.title,
      price: Number(item.price),
      quantity: item.quantity,
    }));
}

function formatOrder(row) {
  return {
    id: row.order_number,
    placedAt: row.created_at,
    status: row.status,
    items: (row.order_items ?? []).map((item) => ({
      id: item.product_id,
      title: item.title,
      price: Number(item.unit_price),
      quantity: item.quantity,
    })),
    total: Number(row.total),
  };
}

app.post(
  '/api/orders',
  validateRequest({
    body: requestSchemas.noBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { data: orderId, error: placeError } =
        await req.supabase.rpc('place_order');

      if (placeError?.code === 'P0001') {
        if (placeError.message === 'Cart is empty') {
          throw new ApiError(400, 'CART_EMPTY', 'Cart is empty.');
        }
        if (placeError.message === 'Authentication required') {
          throw new ApiError(401, 'UNAUTHORIZED', 'Please log in first.');
        }
      }
      if (placeError) throw placeError;
      if (!orderId) throw new Error('Order creation returned no order ID.');

      const { data, error } = await req.supabase
        .from('orders')
        .select(
          'id, order_number, status, total, created_at, order_items(product_id, title, unit_price, quantity)'
        )
        .eq('id', orderId)
        .eq('user_id', req.userId)
        .single();

      if (error) throw error;
      res.status(201).json({ order: formatOrder(data), cart: [] });
    } catch (error) {
      next(error);
    }
  }
);

app.get(
  '/api/orders',
  validateRequest({
    body: requestSchemas.noBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { data, error } = await req.supabase
        .from('orders')
        .select(
          'id, order_number, status, total, created_at, order_items(product_id, title, unit_price, quantity)'
        )
        .eq('user_id', req.userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      res.json({ orders: (data ?? []).map(formatOrder) });
    } catch (error) {
      next(error);
    }
  }
);

app.get(
  '/api/cart',
  validateRequest({
    body: requestSchemas.noBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { data, error } = await req.supabase
        .from('cart_items')
        .select('product_id, title, price, quantity, created_at')
        .eq('user_id', req.userId);

      if (error) throw error;
      res.json({ cart: formatCart(data ?? []) });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  '/api/cart/items',
  validateRequest({
    body: requestSchemas.addCartBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { productId, quantity } = req.validated.body;
      const product = await getCatalogProduct(productId);

      if (!product) {
        return next(new ApiError(404, 'PRODUCT_NOT_FOUND', 'Product not found.'));
      }

      const { data: existing, error: existingError } = await req.supabase
        .from('cart_items')
        .select('quantity')
        .eq('user_id', req.userId)
        .eq('product_id', String(product.id))
        .maybeSingle();

      if (existingError) throw existingError;

      const { error: upsertError } = await req.supabase
        .from('cart_items')
        .upsert(
          {
            user_id: req.userId,
            product_id: String(product.id),
            title: product.title,
            price: product.price,
            quantity: (existing?.quantity ?? 0) + quantity,
          },
          { onConflict: 'user_id,product_id' }
        );

      if (upsertError) throw upsertError;

      const { data, error } = await req.supabase
        .from('cart_items')
        .select('product_id, title, price, quantity, created_at')
        .eq('user_id', req.userId);

      if (error) throw error;
      res.json({ cart: formatCart(data ?? []) });
    } catch (error) {
      next(error);
    }
  }
);

app.patch(
  '/api/cart/items/:productId',
  validateRequest({
    params: requestSchemas.productParams,
    body: requestSchemas.changeQuantityBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { productId } = req.validated.params;
      const { quantity } = req.validated.body;

      const { data: existing, error: existingError } = await req.supabase
        .from('cart_items')
        .select('quantity')
        .eq('user_id', req.userId)
        .eq('product_id', productId)
        .maybeSingle();

      if (existingError) throw existingError;
      if (!existing) {
        return next(
          new ApiError(404, 'CART_ITEM_NOT_FOUND', 'Cart item not found.')
        );
      }

      if (quantity === 0) {
        const { error } = await req.supabase
          .from('cart_items')
          .delete()
          .eq('user_id', req.userId)
          .eq('product_id', productId);

        if (error) throw error;
      } else {
        const { error } = await req.supabase
          .from('cart_items')
          .update({ quantity })
          .eq('user_id', req.userId)
          .eq('product_id', productId);

        if (error) throw error;
      }

      const { data, error } = await req.supabase
        .from('cart_items')
        .select('product_id, title, price, quantity, created_at')
        .eq('user_id', req.userId);

      if (error) throw error;
      res.json({ cart: formatCart(data ?? []) });
    } catch (error) {
      next(error);
    }
  }
);

app.delete(
  '/api/cart/items/:productId',
  validateRequest({
    params: requestSchemas.productParams,
    body: requestSchemas.noBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { error } = await req.supabase
        .from('cart_items')
        .delete()
        .eq('user_id', req.userId)
        .eq('product_id', req.validated.params.productId);

      if (error) throw error;

      const { data, error: loadError } = await req.supabase
        .from('cart_items')
        .select('product_id, title, price, quantity, created_at')
        .eq('user_id', req.userId);

      if (loadError) throw loadError;
      res.json({ cart: formatCart(data ?? []) });
    } catch (error) {
      next(error);
    }
  }
);

app.delete(
  '/api/cart',
  validateRequest({
    body: requestSchemas.noBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { error } = await req.supabase
        .from('cart_items')
        .delete()
        .eq('user_id', req.userId);

      if (error) throw error;
      res.json({ cart: [] });
    } catch (error) {
      next(error);
    }
  }
);

app.get(
  '/api/wishlist',
  validateRequest({
    body: requestSchemas.noBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { data, error } = await req.supabase
        .from('wishlist_items')
        .select('product')
        .eq('user_id', req.userId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      res.json({ wishlist: (data ?? []).map((row) => row.product) });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  '/api/wishlist/items',
  validateRequest({
    body: requestSchemas.addWishlistBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { productId } = req.validated.body;
      const product = await getCatalogProduct(productId);

      if (!product) {
        return next(new ApiError(404, 'PRODUCT_NOT_FOUND', 'Product not found.'));
      }

      const { error } = await req.supabase
        .from('wishlist_items')
        .upsert(
          {
            user_id: req.userId,
            product_id: String(product.id),
            product,
          },
          { onConflict: 'user_id,product_id' }
        );

      if (error) throw error;
        res.status(201).json({ product });
    } catch (error) {
      next(error);
    }
  }
);

app.delete(
  '/api/wishlist/items/:productId',
  validateRequest({
    params: requestSchemas.productParams,
    body: requestSchemas.noBody,
    query: requestSchemas.noQuery,
  }),
  async (req, res, next) => {
    try {
      const { error } = await req.supabase
        .from('wishlist_items')
        .delete()
        .eq('user_id', req.userId)
        .eq('product_id', req.validated.params.productId);

      if (error) throw error;
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  }
);

app.use('/api', (req, res, next) => {
  next(new ApiError(404, 'NOT_FOUND', 'API endpoint not found.'));
});
app.use(errorHandler);

export default app;

let query = catalogSupabase
  .from('products')
  .select(
    'id, title, description, price, category_slug, thumbnail, images, rating, stock, discount_percentage',
    { count: 'exact' }
  );

if (q) query = query.ilike('title', `%${q}%`);
if (category.length) query = query.in('category_slug', category);

const { data, count, error } = await query
  .order(column, { ascending })
  .range(start, start + limit - 1);

if (error) throw error;