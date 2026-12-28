// @vitest-environment jsdom

import { useState } from 'react';
import {
  cleanup,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import Cart from './Cart';

function ContextOutlet({ context }) {
  return <Outlet context={context} />;
}

function CartHarness({ onChangeQuantity }) {
  const [cart, setCart] = useState([
    { id: '1', title: 'Test lamp', price: 10, quantity: 2 },
  ]);

  function changeQuantity(id, amount) {
    onChangeQuantity(id, amount);

    setCart((items) =>
      items.flatMap((item) => {
        if (String(item.id) !== String(id)) return [item];

        const quantity = Math.max(0, item.quantity + amount);
        return quantity === 0 ? [] : [{ ...item, quantity }];
      })
    );
  }

  return (
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route
          element={
            <ContextOutlet
              context={{
                cart,
                cartLoading: false,
                onChangeQuantity: changeQuantity,
                onRemove: (id) =>
                  setCart((items) =>
                    items.filter((item) => String(item.id) !== String(id))
                  ),
                onPlaceOrder: vi.fn(),
              }}
            />
          }
        >
          <Route path="/" element={<Cart />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('cart quantity controls', () => {
  afterEach(() => cleanup());

  it('changes quantity and removes an item when quantity reaches zero', async () => {
    const user = userEvent.setup();
    const onChangeQuantity = vi.fn();

    render(<CartHarness onChangeQuantity={onChangeQuantity} />);

    await user.click(
      screen.getByRole('button', { name: 'Increase Test lamp quantity' })
    );

    expect(onChangeQuantity).toHaveBeenLastCalledWith('1', 1);
    expect(screen.getByText('3', { exact: true })).toBeInTheDocument();
    expect(screen.getAllByText('$30.00')).toHaveLength(2);

    for (let count = 0; count < 3; count += 1) {
      await user.click(
        screen.getByRole('button', { name: 'Decrease Test lamp quantity' })
      );
    }

    expect(onChangeQuantity).toHaveBeenLastCalledWith('1', -1);
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });
});     