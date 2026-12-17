import dotenv from 'dotenv'
import path from 'node:path'
import { z } from 'zod'

// Carrega o arquivo .env da raiz do monorepo (ou local se existir)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') })
dotenv.config()

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(8080),
  HOST: z.string().default('0.0.0.0'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().url().default('postgresql://almox:sua_senha_segura_do_banco_aqui@localhost:5433/almoxarifado?schema=public'),
  // Conexao direta (sem pgbouncer) usada pelo Prisma Migrate. No Supabase: pooler em modo session (porta 5432).
  DIRECT_URL: z.string().url().optional(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET deve possuir no mínimo 32 caracteres').default('chave_secreta_padrao_minimo_32_caracteres_dev'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  ADMIN_LOGIN: z.string().default('admin'),
  ADMIN_PASSWORD: z.string().min(6).default('admin123456'),
  ADMIN_NOME: z.string().default('Administrador do Sistema'),
  FEATURE_ORCAMENTO_ENABLED: z.coerce.boolean().default(false),
})

const _env = envSchema.safeParse(process.env)

if (!_env.success) {
  console.error('Erro de validacao das variaveis de ambiente:')
  console.error(JSON.stringify(_env.error.format(), null, 2))
  process.exit(1)
}

export const env = _env.data

// Garante que o Prisma Client encontre DATABASE_URL no process.env mesmo em ambiente de testes sem arquivo .env
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = env.DATABASE_URL
}

// O schema.prisma referencia DIRECT_URL; em ambiente local/Docker (sem pooler) ela e igual a DATABASE_URL
if (!process.env.DIRECT_URL) {
  process.env.DIRECT_URL = env.DIRECT_URL ?? env.DATABASE_URL
}
