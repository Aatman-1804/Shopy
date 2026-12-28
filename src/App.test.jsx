// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import App from './App';

const { authState } = vi.hoisted(() => ({
  authState: { currentUser: null, authLoading: false },
}));

vi.mock('./authentication/AuthContext', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => authState,
}));

vi.mock('./context/CartContext', () => ({
  CartProvider: ({ children }) => children,
}));

vi.mock('./context/WishlistContext', () => ({
  WishlistProvider: ({ children }) => children,
}));

vi.mock('./modules/ShopPage', async () => {
  const { Outlet } = await import('react-router-dom');

  return {
    default: () => (
      <Outlet
        context={{
          searchTerm: '',
          onAddToCart: vi.fn(),
          cart: [],
          cartLoading: false,
          onChangeQuantity: vi.fn(),
          onRemove: vi.fn(),
          onPlaceOrder: vi.fn(),
        }}
      />
    ),
  };
});

vi.mock('./authentication/Login', () => ({
  default: () => <h1>Login route rendered</h1>,
}));

vi.mock('./modules/Cart', () => ({
  default: () => <h1>Cart route rendered</h1>,
}));

describe('protected routes', () => {
  beforeEach(() => {
    authState.currentUser = null;
    authState.authLoading = false;
    window.history.replaceState({}, '', '/cart');
  });

  afterEach(() => {
    cleanup();
  });

  it('redirects an unauthenticated visitor to login', async () => {
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Login route rendered' })
    ).toBeInTheDocument();
  });

  it('shows the protected cart route to an authenticated user', async () => {
    authState.currentUser = { id: 'test-user' };

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Cart route rendered' })
    ).toBeInTheDocument();
  });

  it('shows a loading message while checking authentication', () => {
    authState.authLoading = true;

    render(<App />);

    expect(screen.getByText('Checking your session...')).toBeInTheDocument();
  });
});