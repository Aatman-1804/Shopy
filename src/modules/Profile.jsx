import { useEffect, useState } from 'react';
import { useAuth } from '../authentication/AuthContext';
import { apiRequest } from '../lib/api';

export default function Profile() {
  const { currentUser, logout } = useAuth();
  const [error, setError] = useState('');
  const userId = currentUser?.id;
  const [orderState, setOrderState] = useState({
    userId: null,
    latestOrder: null,
    error: '',
  });

  useEffect(() => {
    let active = true;

    if (!userId) return undefined;

    apiRequest('/orders')
      .then(({ orders }) => {
        if (active) {
          setOrderState({
            userId,
            latestOrder: orders[0] ?? null,
            error: '',
          });
        }
      })
      .catch((loadError) => {
        if (active) {
          setOrderState({
            userId,
            latestOrder: null,
            error: loadError.message,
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
      : { latestOrder: null, error: '' };
  const orderLoading = Boolean(userId) && orderState.userId !== userId;

  async function handleLogout() {
    const result = await logout();
    if (result.error) setError(result.error);
  }
  return (
    <section className="mx-auto max-w-2xl rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--text)]">
      <h1 className="text-2xl font-bold">My Profile</h1>
      <p className="mt-4 text-sm text-[var(--muted)]">Email address</p>
      <p className="mt-1 font-medium">{currentUser?.email}</p>

      <section className="mt-6 rounded-lg border border-[var(--border)] p-4">
        <h2 className="text-lg font-semibold">Latest order</h2>
        {orderLoading ? (
          <p className="mt-2 text-sm text-[var(--muted)]" role="status">
            Loading your latest order...
          </p>
        ) : currentOrderState.error ? (
          <p className="mt-2 text-sm text-red-700" role="alert">
            Could not load your latest order: {currentOrderState.error}
          </p>
        ) : currentOrderState.latestOrder ? (
          <>
            <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
              <span>Order {currentOrderState.latestOrder.id}</span>
              <span className="capitalize">{currentOrderState.latestOrder.status}</span>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {new Date(currentOrderState.latestOrder.placedAt).toLocaleString()}
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {currentOrderState.latestOrder.items.map((item) => (
                <li className="flex justify-between gap-4" key={item.id}>
                  <span>{item.title} × {item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-right font-semibold">
              Total: ${currentOrderState.latestOrder.total.toFixed(2)}
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm text-[var(--muted)]">
            You haven’t placed an order yet.
          </p>
        )}
      </section>

      {error && (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <button
        className="mt-6 rounded-lg bg-[var(--accent)] px-4 py-2.5 font-semibold text-white"
        type="button"
        onClick={handleLogout}
      >
        Log out
      </button>
    </section>
  );
}