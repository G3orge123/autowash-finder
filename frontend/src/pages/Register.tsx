import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '../components/layout';
import { Button, Card, Input, Select } from '../components/ui';
import { useAuth } from '../hooks';
import { Role } from '../types';

const RegisterPage: React.FC = () => {
  const { register, registerLoading, registerError } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    role: 'USER' as Role,
    licensePlate: '',
    carType: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((c) => ({ ...c, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    register({
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phoneNumber: formData.phoneNumber || undefined,
      role: formData.role,
      cars:
        formData.role === 'USER' && formData.licensePlate
          ? [{ licensePlate: formData.licensePlate, carType: formData.carType || 'Car' }]
          : [],
    });
  };

  const errorMessage: string | null = (() => {
    if (!registerError) return null;
    const err = registerError as any;
    return err?.error || err?.message || 'A apărut o eroare. Încearcă din nou.';
  })();

  return (
    <section className="bg-gray-50 py-12 min-h-[calc(100vh-8rem)]">
      <Container className="max-w-2xl">
        <Card>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Creare cont</h1>
            <p className="mt-2 text-sm text-gray-600">
              Completează datele de mai jos pentru a-ți crea un cont.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-5 md:grid-cols-2">
              <Input label="Prenume" name="firstName" value={formData.firstName} onChange={handleChange} required />
              <Input label="Nume" name="lastName" value={formData.lastName} onChange={handleChange} required />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Input label="Email" name="email" type="email" autoComplete="email" value={formData.email} onChange={handleChange} required />
              <Input
                label="Parolă (min. 6 caractere)"
                name="password"
                type="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Input label="Telefon" name="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handleChange} />
              <Select
                label="Tip cont"
                name="role"
                value={formData.role}
                onChange={handleChange}
                options={[
                  { value: 'USER', label: 'Client' },
                  { value: 'OWNER', label: 'Proprietar spălătorie' },
                ]}
              />
            </div>

            {formData.role === 'USER' && (
              <div className="grid gap-5 md:grid-cols-2">
                <Input label="Număr înmatriculare" name="licensePlate" value={formData.licensePlate} onChange={handleChange} />
                <Input label="Tip mașină" name="carType" placeholder="Sedan, SUV, Hatchback" value={formData.carType} onChange={handleChange} />
              </div>
            )}

            <Button type="submit" className="w-full" isLoading={registerLoading}>
              Creează cont
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Ai deja cont?{' '}
            <Link className="font-medium text-blue-600 hover:text-blue-700" to="/login">
              Autentifică-te
            </Link>
          </p>
        </Card>
      </Container>
    </section>
  );
};

export default RegisterPage;
