import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createClient } from '@supabase/supabase-js';

vi.mock('../backend/catalog.js', () => ({
  getCatalogProduct: vi.fn(async (productId) =>
    String(productId) === '1'
      ? { id: 1, title: 'Test product', price: 12.5 }
      : null
  ),
}));

import app from '../backend/app.js';

const {
  VITE_SUPABASE_URL,
  VITE_SUPABASE_PUBLISHABLE_KEY,
  TEST_USER_EMAIL,
  TEST_USER_PASSWORD,
} = process.env;

if (
  !VITE_SUPABASE_URL ||
  !VITE_SUPABASE_PUBLISHABLE_KEY ||
  !TEST_USER_EMAIL ||
  !TEST_USER_PASSWORD
) {
  throw new Error('Set test Supabase and test-user variables in .env.test.local.');
}

const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

let accessToken;
let testUserId;

function authHeader() {
  return { Authorization: `Bearer ${accessToken}` };
}

async function clearTestData() {
  const cart = await request(app).delete('/api/cart').set(authHeader());
  const wishlist = await request(app)
    .delete('/api/wishlist/items/1')
    .set(authHeader());

  if (cart.status !== 200 || wishlist.status !== 204) {
    throw new Error('Could not clear test-user cart and wishlist.');
  }
}

beforeAll(async () => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: TEST_USER_EMAIL,
    password: TEST_USER_PASSWORD,
  });

  if (error || !data.session) {
    throw new Error(`Test-user sign-in failed: ${error?.message ?? 'No session returned.'}`);
  }

  accessToken = data.session.access_token;
  testUserId = data.session.user.id;
});

beforeEach(async () => {
  await clearTestData();
});

afterAll(async () => {
  if (accessToken) {
    await clearTestData();
    await supabase.auth.signOut();
  }
});

describe('API authentication', () => {
  it('rejects requests without a bearer token', async () => {
    const response = await request(app).get('/api/cart');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });
});

describe('Cart API', () => {
  it('demonstrates that a user can tamper with their cart price directly', async () => {
    await request(app)
      .post('/api/cart/items')
      .set(authHeader())
      .send({ productId: 1, quantity: 1 })
      .expect(200);

    const { data, error } = await supabase
      .from('cart_items')
      .update({ price: 0.01 })
      .eq('user_id', testUserId)
      .eq('product_id', '1')
      .select('price')
      .single();

    expect(error).toBeNull();
    expect(data.price).toBe(0.01);

    const placed = await request(app)
      .post('/api/orders')
      .set(authHeader())
      .expect(201);

    expect(placed.body.order.total).toBe(0.01);
  });

  it('adds an item, changes its quantity, and removes it at zero', async () => {
    const added = await request(app)
      .post('/api/cart/items')
      .set(authHeader())
      .send({ productId: 1, quantity: 2 });

    expect(added.status).toBe(200);
    expect(added.body.cart).toEqual([
      { id: '1', title: 'Test product', price: 12.5, quantity: 2 },
    ]);

    const changed = await request(app)
      .patch('/api/cart/items/1')
      .set(authHeader())
      .send({ quantity: 3 });

    expect(changed.status).toBe(200);
    expect(changed.body.cart[0].quantity).toBe(3);

    const removed = await request(app)
      .patch('/api/cart/items/1')
      .set(authHeader())
      .send({ quantity: 0 });

    expect(removed.status).toBe(200);
    expect(removed.body.cart).toEqual([]);
  });

  it('rejects an invalid quantity', async () => {
    const response = await request(app)
      .post('/api/cart/items')
      .set(authHeader())
      .send({ productId: 1, quantity: 0 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('Wishlist API', () => {
  it('adds an item, lists it, and removes it', async () => {
    const added = await request(app)
      .post('/api/wishlist/items')
      .set(authHeader())
      .send({ productId: 1 });

    expect(added.status).toBe(201);
    expect(added.body.product.id).toBe(1);

    const listed = await request(app)
      .get('/api/wishlist')
      .set(authHeader());

    expect(listed.status).toBe(200);
    expect(listed.body.wishlist.map((product) => product.id)).toContain(1);

    const removed = await request(app)
      .delete('/api/wishlist/items/1')
      .set(authHeader());

    expect(removed.status).toBe(204);
  });
});

describe('Orders API', () => {
  it('rejects checkout when the cart is empty', async () => {
    const response = await request(app)
      .post('/api/orders')
      .set(authHeader());

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('CART_EMPTY');
  });

  it('places an order, clears the cart, and returns it in history', async () => {
    await request(app)
      .post('/api/cart/items')
      .set(authHeader())
      .send({ productId: 1, quantity: 2 })
      .expect(200);

    const placed = await request(app)
      .post('/api/orders')
      .set(authHeader());

    expect(placed.status).toBe(201);
    expect(placed.body.order.total).toBe(25);
    expect(placed.body.cart).toEqual([]);

    const history = await request(app)
      .get('/api/orders')
      .set(authHeader());

    expect(history.status).toBe(200);
    expect(history.body.orders).toContainEqual(placed.body.order);
  });
});