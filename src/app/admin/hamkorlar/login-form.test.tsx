import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import LoginForm from './login-form';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('shows localized failure feedback and unlocks the login form after a rejected request', async () => {
  const fetch = vi.fn().mockRejectedValue(new Error('Network unavailable'));
  vi.stubGlobal('fetch', fetch);
  render(<LoginForm scope="team" labels={{ password: 'Password', submit: 'Sign in', error: 'Please try again.' }} />);
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-only' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Please try again.'));
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  expect(fetch).toHaveBeenCalledWith('/api/admin/login', expect.objectContaining({ body: JSON.stringify({ secret: 'test-only', scope: 'team' }) }));
});
