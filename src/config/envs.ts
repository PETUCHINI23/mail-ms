import 'dotenv/config';
import joi from 'joi';

interface EnvVars {
  NATS_SERVERS: string;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_SECURE: boolean;
  SMTP_USER: string;
  SMTP_PASS: string;
  MAIL_FROM: string;
  FRONTEND_URL: string;
}

const envsSchema = joi
  .object<EnvVars>({
    NATS_SERVERS: joi.string().required(),
    // Si SMTP_HOST está vacío se usa una cuenta de prueba de Ethereal
    // (los correos no llegan de verdad, pero se ve una URL de vista previa en consola)
    SMTP_HOST: joi.string().allow('').default(''),
    SMTP_PORT: joi.number().integer().default(587),
    SMTP_SECURE: joi.boolean().default(false),
    SMTP_USER: joi.string().allow('').default(''),
    SMTP_PASS: joi.string().allow('').default(''),
    MAIL_FROM: joi
      .string()
      .default('"ARES Tickets" <no-reply@ares-tickets.dev>'),
    FRONTEND_URL: joi.string().uri().default('http://localhost:5173'),
  })
  .unknown(true);

const result = envsSchema.validate(process.env, { abortEarly: false });
if (result.error) {
  throw new Error(`Config validation error: ${result.error.message}`);
}

const envVars = result.value;

export const envs = {
  natsServers: envVars.NATS_SERVERS.split(',')
    .map((server) => server.trim())
    .filter((server) => server.length > 0),
  smtp: {
    host: envVars.SMTP_HOST,
    port: envVars.SMTP_PORT,
    secure: envVars.SMTP_SECURE,
    user: envVars.SMTP_USER,
    pass: envVars.SMTP_PASS,
  },
  mailFrom: envVars.MAIL_FROM,
  frontendUrl: envVars.FRONTEND_URL.replace(/\/$/, ''),
} as const;
