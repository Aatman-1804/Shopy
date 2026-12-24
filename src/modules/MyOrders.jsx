import { useEffect, useState } from 'react';
import { useAuth } from '../authentication/AuthContext';
import { apiRequest } from '../lib/api';

export default function MyOrders() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;
  const [orderState, setOrderState] = useState({
    userId: null,
    orders: [],
    error: '',
  });

  useEffect(() => {
    let active = true;

    if (!userId) return undefined;

    apiRequest('/orders')
      .then(({ orders: savedOrders }) => {
        if (active) {
          setOrderState({ userId, orders: savedOrders, error: '' });
        }
      })
      .catch((loadError) => {
        if (active) {
          setOrderState({
            userId,
            orders: [],
            error: `Could not load your orders: ${loadError.message}`,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const currentOrderState =
    orderState.userId === userId
      ? orderState
      : { orders: [], error: '' };
  const loading = Boolean(userId) && orderState.userId !== userId;

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--text)]">
      <h1 className="text-2xl font-bold">My Orders</h1>
      {loading ? (
        <p className="mt-3 text-[var(--muted)]">Loading your orders...</p>
      ) : currentOrderState.error ? (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {currentOrderState.error}
        </p>
      ) : currentOrderState.orders.length === 0 ? (
        <p className="mt-3 text-[var(--muted)]">You don’t have any orders yet.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {currentOrderState.orders.map((order) => (
            <article
              className="rounded-lg border border-[var(--border)] p-4"
              key={order.id}
            >
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-semibold">Order {order.id}</h2>
                <span className="text-sm text-[var(--muted)]">{order.status}</span>
              </div>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {new Date(order.placedAt).toLocaleString()}
              </p>
              <ul className="mt-4 space-y-2">
                {order.items.map((item) => (
                  <li className="flex justify-between gap-4 text-sm" key={item.id}>
                    <span>{item.title} × {item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-right font-bold">
                Total: ${order.total.toFixed(2)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}