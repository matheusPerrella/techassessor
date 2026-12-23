import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import {cfg} from './config.js';
import {log} from './util.js';

let transporte = null;
if (cfg.smtp) transporte = nodemailer.createTransport({host: cfg.smtp.host, port: cfg.smtp.port, secure: cfg.smtp.secure, requireTLS: !cfg.smtp.secure, auth: cfg.smtp.user ? {user: cfg.smtp.user, pass: cfg.smtp.pass} : undefined});

// Em desenvolvimento, sem SMTP, a mensagem vai para uma pasta local (fora do git) em vez de sair.
export async function enviarEmail(para, assunto, texto) {
  if (transporte) {
    try { await transporte.sendMail({from: cfg.remetente, to: para, subject: assunto, text: texto}); return true; }
    catch (e) { log('erro', 'envio de e-mail falhou', {erro: e.message}); return false; }
  }
  if (cfg.caixaDev) {
    fs.mkdirSync(cfg.caixaDev, {recursive: true});
    fs.writeFileSync(path.join(cfg.caixaDev, `${Date.now()}-${Math.random().toString(36).slice(2, 6)}.json`), JSON.stringify({para, assunto, texto}), {mode: 0o600});
    return true;
  }
  log('aviso', 'e-mail não enviado: SMTP não configurado', {assunto});
  return false;
}
