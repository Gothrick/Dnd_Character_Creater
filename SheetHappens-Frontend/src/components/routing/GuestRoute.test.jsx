import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../context/AuthContext';
import GuestRoute from './GuestRoute';

vi.mock('../../context/AuthContext');

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard" element={<div>Dashboard page</div>} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<div>Login page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('GuestRoute', () => {
  it('shows a loading state while auth is still resolving', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, isLoading: true });

    renderAt('/login');

    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });

  it('renders the guest content when not authenticated', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, isLoading: false });

    renderAt('/login');

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('redirects an already-authenticated user to /dashboard', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, isLoading: false });

    renderAt('/login');

    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
  });
});
