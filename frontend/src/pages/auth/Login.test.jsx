
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import Login from './Login';
import { loginUser } from '../../api/auth';

vi.mock('../../api/auth', () => ({
  loginUser: vi.fn(),
}));

const mockedNavigate = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useNavigate: () => mockedNavigate,
  };
});

describe('Login page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders login form fields and button', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /welcome back/i })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText('you@example.com')
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText('Enter your password')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /sign in/i })
    ).toBeInTheDocument();
  });

  it('logs in successfully and navigates to dashboard', async () => {
    const user = userEvent.setup();

    loginUser.mockResolvedValue({
      data: {
        token: 'test-jwt-token',
      },
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(
      screen.getByPlaceholderText('you@example.com'),
      'test@example.com'
    );

    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'Password@123'
    );

    await user.click(
      screen.getByRole('button', { name: /sign in/i })
    );

    await waitFor(() => {
      expect(loginUser).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'Password@123',
      });

      expect(localStorage.getItem('token')).toBe('test-jwt-token');

      expect(mockedNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('displays an error when login fails', async () => {
    const user = userEvent.setup();

    loginUser.mockRejectedValue({
      response: {
        data: {
          message: 'Invalid credentials',
        },
      },
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(
      screen.getByPlaceholderText('you@example.com'),
      'wrong@example.com'
    );

    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'WrongPassword'
    );

    await user.click(
      screen.getByRole('button', { name: /sign in/i })
    );

    expect(
      await screen.findByText('Invalid credentials')
    ).toBeInTheDocument();

    expect(localStorage.getItem('token')).toBeNull();
  });
});
