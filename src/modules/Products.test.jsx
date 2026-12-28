// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import Products from './Products';

vi.mock('../context/WishlistContext', () => ({
  useWishlist: () => ({
    toggleWishlist: vi.fn(),
    isWishlisted: () => false,
  }),
}));

function ContextOutlet({ context }) {
  return <Outlet context={context} />;
}

function productTitles() {
  return screen
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);
}

describe('product filters and sorting', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('filters by category and sorts matching products by price', async () => {
    const user = userEvent.setup();

    const products = [
      {
        id: 1,
        title: 'Desk Lamp',
        description: 'A lamp for your desk',
        category: 'home',
        price: 30,
        thumbnail: '',
      },
      {
        id: 2,
        title: 'Armchair',
        description: 'A chair for your home',
        category: 'home',
        price: 20,
        thumbnail: '',
      },
      {
        id: 3,
        title: 'Shampoo',
        description: 'Hair care',
        category: 'beauty',
        price: 10,
        thumbnail: '',
      },
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ products }),
      })
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            element={
              <ContextOutlet
                context={{
                  searchTerm: '',
                  onAddToCart: vi.fn(),
                }}
              />
            }
          >
            <Route path="/" element={<Products />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('3 products')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'home' }));

    expect(productTitles()).toEqual(['Desk Lamp', 'Armchair']);

    await user.selectOptions(
      screen.getByRole('combobox', { name: /sort by/i }),
      'price-asc'
    );

    expect(productTitles()).toEqual(['Armchair', 'Desk Lamp']);
  });
});