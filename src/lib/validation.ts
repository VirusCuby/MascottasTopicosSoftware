import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

const locationSchema = z.object({
  district: z.string().trim().min(1, 'El distrito es obligatorio'),
  address: z.string().trim().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export const createPetSchema = z.object({
  type: z.enum(['dog', 'cat', 'bird', 'other']),
  gender: z.enum(['male', 'female']),
  size: z.enum(['small', 'medium', 'large']),
  primaryColor: z.string().trim().min(1, 'El color principal es obligatorio'),
  description: z.string().trim().optional(),
  status: z.enum(['lost', 'found', 'adoption']),
  location: locationSchema.optional(),
  images: z.array(z.string().url()).optional(),
});

export const updatePetSchema = createPetSchema.partial();

export const createMessageSchema = z.object({
  receiverId: z.coerce.number().int().positive(),
  text: z.string().trim().min(1, 'El mensaje no puede estar vacío'),
  petId: z.coerce.number().int().positive().optional(),
});

export function formatZodError(error: z.ZodError): string {
  return error.issues.map((issue) => issue.message).join(', ');
}
