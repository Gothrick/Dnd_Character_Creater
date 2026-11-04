import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import PasswordField from './PasswordField';

describe('PasswordField', () => {
  it('renders as a masked password input by default', () => {
    render(<PasswordField id="password" label="Password" value="" onChange={() => {}} />);

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('toggles to a visible text input and back when the toggle button is clicked', async () => {
    const user = userEvent.setup();
    render(<PasswordField id="password" label="Password" value="" onChange={() => {}} />);

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('forwards input props such as name and value, and reports changes', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();
    render(<PasswordField id="password" name="password" label="Password" value="" onChange={handleChange} />);

    await user.type(screen.getByLabelText('Password'), 'x');

    expect(handleChange).toHaveBeenCalled();
    expect(handleChange.mock.calls[0][0].target.name).toBe('password');
  });

  it('shows the error message when one is passed', () => {
    render(<PasswordField id="password" label="Password" value="" onChange={() => {}} error="Too short" />);

    expect(screen.getByText('Too short')).toBeInTheDocument();
  });

  it('renders no error text when none is passed', () => {
    render(<PasswordField id="password" label="Password" value="" onChange={() => {}} />);

    expect(screen.queryByText('Too short')).not.toBeInTheDocument();
  });
});
