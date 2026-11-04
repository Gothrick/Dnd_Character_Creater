import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

vi.mock('../../context/AuthContext');

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<div>Login page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Dashboard page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  it('shows a loading state while auth is still resolving', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, isLoading: true });

    renderAt('/dashboard');

    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument();
  });

  it('redirects to /login when not authenticated', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, isLoading: false });

    renderAt('/dashboard');

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('renders the protected content when authenticated', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, isLoading: false });

    renderAt('/dashboard');

    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
  });
});
