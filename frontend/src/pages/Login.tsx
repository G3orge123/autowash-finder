import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '../components/layout';
import { Button, Card, Input } from '../components/ui';
import { useAuth } from '../hooks';

const LoginPage: React.FC = () => {
  const { login, loginLoading, isError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    login({ email, password });
  };

  return (
    <section className="bg-gray-50 py-12 min-h-[calc(100vh-8rem)]">
      <Container className="max-w-md">
        <Card>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Log in</h1>
            <p className="mt-2 text-sm text-gray-600">
              Access your bookings and saved wash stations.
            </p>
          </div>

          {isError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Login failed. Check your email and password.
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <Button type="submit" className="w-full" isLoading={loginLoading}>
              Log in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            New to Washify?{' '}
            <Link className="font-medium text-blue-600 hover:text-blue-700" to="/register">
              Create an account
            </Link>
          </p>
        </Card>
      </Container>
    </section>
  );
};

export default LoginPage;
