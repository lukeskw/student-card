import { z } from 'zod'
import { normalizeCpf } from './identity'

const required = z.string().trim().min(1, 'Campo obrigatório.')
export const studentSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email('Informe um e-mail válido.'))
    .transform((email) => email.toLowerCase()),
  name: required,
  cpf: required.refine(
    (value) => normalizeCpf(value).length === 11,
    'Informe um CPF com 11 dígitos.',
  ),
  cnh: z.string().trim(),
  birthDate: required,
  institution: required,
  course: required,
  level: required,
  enrollment: required,
  year: required.refine(
    (value) => /^\d{4}$/.test(value) && Number(value) >= 2020 && Number(value) <= 2100,
    'Informe um ano entre 2020 e 2100.',
  ),
})
export type StudentFormValues = z.infer<typeof studentSchema>
