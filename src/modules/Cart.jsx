import { Link, useOutletContext } from 'react-router-dom';
import { useState } from 'react';

export default function Cart() {
  const {
    cart,
    cartLoading,
    onChangeQuantity,
    onRemove,
    onPlaceOrder,
  } = useOutletContext();
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  async function handlePlaceOrder() {
    setError('');
    setPlacingOrder(true);

    try {
      const result = await onPlaceOrder();

      if (result?.error) {
        setError(result.error);
      } else {
        setConfirmation(result.order);
      }
    } catch (placeOrderError) {
      setError(placeOrderError.message);
    } finally {
      setPlacingOrder(false);
    }
  }

  if (cartLoading) {
    return <p className="py-12 text-center text-[var(--muted)]">Loading cart...</p>;
  }

  return (
    <section className="text-[var(--text)]">
      <h1 className="mb-6 text-2xl font-bold">Your Cart</h1>

      {confirmation ? (
        <div className="mt-6 rounded-xl border border-green-300 bg-green-50 p-6">
          <h2 className="text-xl font-bold text-green-900">Order confirmed!</h2>
          <p className="mt-2 text-green-800">
            Order {confirmation.id}
          </p>
          <p className="mt-1 text-green-800">
            Total: ${Number(confirmation.total).toFixed(2)}
          </p>
          <Link className="mt-4 inline-block underline" to="/">
            Continue shopping
          </Link>
        </div>
      ) : cart.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <p className="text-[var(--muted)]">Your cart is empty.</p>
          <Link
            className="mt-5 inline-block rounded-lg bg-[var(--accent)] px-4 py-2.5 font-semibold text-white no-underline"
            to="/"
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5">
            {cart.map((item) => (
              <article
                className="flex flex-wrap items-center justify-between gap-4 py-5"
                key={item.id}
              >
                <div>
                  <h2 className="font-semibold">{item.title}</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    ${item.price.toFixed(2)} each
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    className="h-8 w-8 rounded-md border border-[var(--border)]"
                    type="button"
                    onClick={() => onChangeQuantity(item.id, -1)}
                    aria-label={`Decrease ${item.title} quantity`}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    className="h-8 w-8 rounded-md border border-[var(--border)]"
                    type="button"
                    onClick={() => onChangeQuantity(item.id, 1)}
                    aria-label={`Increase ${item.title} quantity`}
                  >
                    +
                  </button>
                  <button
                    className="text-sm font-medium text-red-700"
                    type="button"
                    onClick={() => onRemove(item.id)}
                  >
                    Remove
                  </button>
                </div>

                <p className="w-full text-right font-semibold sm:w-auto">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </article>
            ))}
          </div>

          <aside className="h-fit rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-lg font-bold">Order summary</h2>
            <p className="mt-4 flex justify-between">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </p>
            {error && (
              <p className="mt-3 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}
            <button
              className="mt-5 w-full rounded-lg bg-[var(--accent)] px-4 py-3 text-center font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={placingOrder || cart.length === 0}
              onClick={handlePlaceOrder}
            >
              {placingOrder ? 'Placing order...' : 'Place Order'}
            </button>
            <Link
              className="mt-3 block rounded-lg border border-[var(--border)] px-4 py-3 text-center font-semibold text-[var(--text)] no-underline hover:border-[var(--accent)]"
              to="/"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}