import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';
import { envs } from 'src/config';
import { MailContent } from './templates';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger('MailService');
  private transporter!: Transporter;
  private usingEthereal = false;

  async onModuleInit() {
    if (envs.smtp.host) {
      this.transporter = nodemailer.createTransport({
        host: envs.smtp.host,
        port: envs.smtp.port,
        secure: envs.smtp.secure,
        auth: envs.smtp.user
          ? { user: envs.smtp.user, pass: envs.smtp.pass }
          : undefined,
      });
      this.logger.log(`SMTP configured: ${envs.smtp.host}:${envs.smtp.port}`);
      return;
    }

    // Sin SMTP: cuenta de pruebas de Ethereal (https://ethereal.email)
    try {
      const testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: { user: testAccount.user, pass: testAccount.pass },
      });
      this.usingEthereal = true;
      this.logger.warn(
        `SMTP_HOST vacío: usando Ethereal (${testAccount.user}). Los correos NO llegan; revisa la URL de vista previa en consola.`,
      );
    } catch (error) {
      // Último recurso: no se envía nada, solo se imprime el correo en consola
      this.transporter = nodemailer.createTransport({ jsonTransport: true });
      this.logger.error(
        `No se pudo crear la cuenta de Ethereal: ${(error as Error).message}. Los correos solo se mostrarán en consola.`,
      );
    }
  }

  async send(to: string, content: MailContent) {
    try {
      const info = await this.transporter.sendMail({
        from: envs.mailFrom,
        to,
        subject: content.subject,
        text: content.text,
        html: content.html,
      });

      this.logger.log(`Mail "${content.subject}" -> ${to}`);
      if (this.usingEthereal) {
        this.logger.log(`Vista previa: ${nodemailer.getTestMessageUrl(info)}`);
      }
      return info;
    } catch (error) {
      // Un correo fallido nunca debe tumbar el flujo de compra
      this.logger.error(`Mail to ${to} failed: ${(error as Error).message}`);
      return null;
    }
  }
}
