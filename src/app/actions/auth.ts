'use server';

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { createSession, deleteSession } from '@/lib/session';

export async function registerUser(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const phone = formData.get('phone') as string;

  if (!name || !email || !password) {
    throw new Error('Faltan campos obligatorios');
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });      
  if (existingUser) {
    throw new Error('Este correo ya está registrado.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      phone,
    },
  });

  return { success: true };
}

export async function loginUser(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    throw new Error('Debes ingresar tu correo y contraseña');
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error('Credenciales incorrectas');
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new Error('Credenciales incorrectas');
  }

  await createSession(user.id, user.role, user.name);

  return { success: true };
}

export async function logoutUser() {
  await deleteSession();
  return { success: true };
}