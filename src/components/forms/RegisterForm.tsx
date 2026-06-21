'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { PawPrint } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { apiClient } from '@/lib/api-client';
import { notifyAuthChange } from '@/lib/auth-events';

export default function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!formData.name || !formData.email || !formData.password) {
        throw new Error('Por favor completa todos los campos');
      }

      if (formData.password !== formData.confirmPassword) {
        throw new Error('Las contraseñas no coinciden');
      }

      if (formData.password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
      }

      const response = await apiClient.register(
        formData.email,
        formData.password,
        formData.name
      );

      if (response.token && response.user) {
        localStorage.setItem('auth_token', response.token);
        localStorage.setItem('userId', String(response.user.id));
        localStorage.setItem('userName', response.user.name);
        notifyAuthChange();
        toast.success('¡Cuenta creada! Bienvenido a Mascotas Trux');
        router.push('/');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-tag stitched-border p-8">
        <div className="flex items-center gap-2 mb-6">
          <PawPrint className="h-6 w-6 text-marigold" />
          <h1 className="font-display text-2xl font-semibold text-ink">Crear Cuenta</h1>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="mt-6">
          <Input
            type="text"
            name="name"
            label="Nombre Completo"
            placeholder="Juan Pérez"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <Input
            type="email"
            name="email"
            label="Correo Electrónico"
            placeholder="tu@email.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <Input
            type="password"
            name="password"
            label="Contraseña"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <Input
            type="password"
            name="confirmPassword"
            label="Confirmar Contraseña"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          <Button type="submit" variant="primary" isLoading={loading} className="w-full py-2 mt-4">
            Registrarse
          </Button>
        </form>

        <p className="mt-4 text-center text-ink/60">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="text-marigold hover:text-marigold/80 font-medium">
            Iniciar Sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
