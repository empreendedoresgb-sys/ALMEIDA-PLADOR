import { z } from 'zod';

export const ALLOWED_UPLOAD_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_UPLOAD_FILES = 6;

export function validateUploadFile(file: File): { valid: true } | { valid: false; reason: string } {
  if (!ALLOWED_UPLOAD_MIME_TYPES.includes(file.type as (typeof ALLOWED_UPLOAD_MIME_TYPES)[number])) {
    return {
      valid: false,
      reason: `Formato não suportado (${file.name}). Utilize apenas JPEG, PNG ou WebP.`,
    };
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      reason: `O ficheiro ${file.name} excede o limite máximo de 5 MB.`,
    };
  }
  return { valid: true };
}

export const quoteRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Indique o seu nome completo.')
    .max(120, 'O nome é demasiado longo.'),
  email: z
    .string()
    .trim()
    .email('Introduza um endereço de email válido.')
    .max(160),
  phone: z
    .string()
    .trim()
    .min(9, 'Introduza um número de telefone válido (mínimo 9 dígitos).')
    .max(30, 'Número de telefone inválido.'),
  location: z
    .string()
    .trim()
    .min(2, 'Indique a localização da obra (concelho/distrito).')
    .max(120),
  propertyType: z
    .string()
    .trim()
    .min(2, 'Selecione o tipo de imóvel.'),
  service: z
    .string()
    .trim()
    .min(2, 'Selecione o serviço pretendido.'),
  areaM2: z
    .union([z.number().positive('A área deve ser superior a 0 m².').max(50000), z.nan(), z.undefined()])
    .optional()
    .transform((v) => (typeof v === 'number' && !Number.isNaN(v) ? v : undefined)),
  description: z
    .string()
    .trim()
    .min(10, 'Descreva brevemente os trabalhos pretendidos (mínimo 10 caracteres).')
    .max(2500, 'A descrição excede o limite máximo permitido.'),
  indicativeBudget: z.string().trim().max(100).optional(),
  desiredTimeline: z.string().trim().max(100).optional(),
  gdprConsent: z.literal(true, {
    errorMap: () => ({
      message: 'É obrigatório aceitar a Política de Privacidade para submeter o pedido.',
    }),
  }),
  website: z
    .string()
    .max(0, 'Submissão bloqueada por verificação anti-spam.')
    .optional()
    .default(''),
});

export type QuoteRequestInput = z.infer<typeof quoteRequestSchema>;

export const contactMessageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Indique o seu nome.')
    .max(120),
  email: z
    .string()
    .trim()
    .email('Introduza um email válido.')
    .max(160),
  phone: z.string().trim().max(30).optional(),
  subject: z
    .string()
    .trim()
    .min(3, 'Indique o assunto do contacto.')
    .max(160),
  message: z
    .string()
    .trim()
    .min(10, 'Escreva uma mensagem com pelo menos 10 caracteres.')
    .max(2000),
  gdprConsent: z.literal(true, {
    errorMap: () => ({
      message: 'Confirme o consentimento para tratamento do contacto.',
    }),
  }),
  website: z
    .string()
    .max(0, 'Submissão bloqueada por verificação anti-spam.')
    .optional()
    .default(''),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
