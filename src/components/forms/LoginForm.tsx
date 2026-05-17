'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { apiClient } from '@/lib/api-client';

export default function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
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
      if (!formData.email || !formData.password) {
        throw new Error('Por favor completa todos los campos');
      }

      const response = await apiClient.login(formData.email, formData.password);
      
      // Guardar token y datos del usuario en localStorage
      if (response.token && response.user) {
        localStorage.setItem('auth_token', response.token);
        localStorage.setItem('userId', String(response.user.id));
        localStorage.setItem('userName', response.user.name);
        setSuccess(true);
        
        // Redirigir después de 1 segundo
        setTimeout(() => {
          router.push('/');
          router.refresh();
        }, 1000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Iniciar Sesión</h1>

        {error && (
          <Alert type="error" message={error} onClose={() => setError(null)} />
        )}

        {success && (
          <Alert
            type="success"
            message="¡Login exitoso! Redirigiendo..."
          />
        )}

        <form onSubmit={handleSubmit} className="mt-6">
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

          <Button
            type="submit"
            variant="primary"
            isLoading={loading}
            className="w-full py-2 mt-4"
          >
            Iniciar Sesión
          </Button>
        </form>

        <p className="mt-4 text-center text-gray-600">
          ¿No tienes cuenta?{' '}
          <Link href="/registro" className="text-orange-600 hover:text-orange-700 font-medium">
            Registrarse
          </Link>
        </p>
      </div>
    </div>
  );
}
