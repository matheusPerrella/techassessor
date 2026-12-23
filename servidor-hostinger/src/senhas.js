import crypto from 'node:crypto';
import {promisify} from 'node:util';
import {sha256, log} from './util.js';

// Argon2id com os parâmetros mínimos recomendados pela OWASP (19 MiB, 2 passadas).
// Se o módulo do Argon2 não carregar na hospedagem, o app usa o scrypt do próprio Node (também recomendado pela OWASP)
// em vez de parar. Cada hash diz qual método usou, então os dois convivem.
const ARGON = {algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1};
let argon = null;
try { argon = await import('@node-rs/argon2'); }
catch (e) { log('aviso', 'Argon2 indisponível nesta hospedagem; usando scrypt para as senhas', {erro: e.message}); }

// parâmetros da OWASP que gastam pouca memória (8 MiB), bons para hospedagem compartilhada
const scrypt = promisify(crypto.scrypt), SC = {N: 8192, r: 8, p: 10, maxmem: 64 * 1024 * 1024};
async function hashScrypt(senha) {
  const sal = crypto.randomBytes(16), h = await scrypt(String(senha), sal, 32, SC);
  return `$scrypt$n=${SC.N},r=${SC.r},p=${SC.p}$${sal.toString('base64')}$${h.toString('base64')}`;
}
async function conferirScrypt(senha, h) {
  const m = /^\$scrypt\$n=(\d+),r=(\d+),p=(\d+)\$([A-Za-z0-9+/=]+)\$([A-Za-z0-9+/=]+)$/.exec(h);
  if (!m) return false;
  const alvo = Buffer.from(m[5], 'base64');
  const x = await scrypt(String(senha), Buffer.from(m[4], 'base64'), alvo.length, {N: +m[1], r: +m[2], p: +m[3], maxmem: 64 * 1024 * 1024});
  return crypto.timingSafeEqual(x, alvo);
}
export const gerarHash = senha => (argon ? argon.hash(senha, ARGON) : hashScrypt(senha));
export async function conferirSenha(senha, h) {
  if (!h) { await gerarHash(senha || 'x'); return false; } // mesmo tempo quando a conta não existe
  try {
    if (h.startsWith('$scrypt$')) return await conferirScrypt(senha, h);
    if (h.startsWith('$argon2') && argon) return await argon.verify(h, senha);
    return false;
  } catch { return false; }
}

const COMUNS = new Set(`123456789012 1234567890123 12345678901234 123456789123 111111111111 000000000000 123123123123 abcdefghijkl qwertyuiopas qwerty123456
1q2w3e4r5t6y 1qaz2wsx3edc password1234 password123! iloveyou1234 senha1234567 senha123456789 senhasenha12 mudar@123456 trocar123456 brasil123456
abc123456789 123456abcdef palmeiras123 corinthians1 flamengo1234 saopaulo1234 vasco1234567 gremio123456 santos123456 cruzeiro1234 admin1234567
administrador administrator welcome12345 bemvindo1234 controlefinanceiro financeiro123 dinheiro1234 qwertyqwerty asdfghjklçç asdfghjkl123 zxcvbnm12345`.split(/\s+/));

// Regras da senha (OWASP ASVS 2.1): tamanho mínimo 12, sem exigir símbolos, recusando senhas óbvias
export function problemaSenha(senha, {usuario = '', email = '', nome = ''} = {}) {
  const s = String(senha || '');
  if (s.length < 12) return 'A senha precisa ter pelo menos 12 caracteres. Uma frase curta funciona bem.';
  if (s.length > 128) return 'A senha pode ter no máximo 128 caracteres.';
  const b = s.toLowerCase();
  if (COMUNS.has(b) || /^(.)\1+$/.test(s) || /^(0123456789|1234567890|abcdefghij)/.test(b)) return 'Essa senha é muito fácil de adivinhar. Escolha outra.';
  for (const x of [usuario, email.split('@')[0], ...String(nome).split(/\s+/)].map(v => String(v || '').toLowerCase()).filter(v => v.length >= 4)) if (b.includes(x)) return 'A senha não pode conter seu nome, usuário ou e-mail.';
  return null;
}

// Verificação opcional em vazamentos conhecidos (Have I Been Pwned, só os 5 primeiros caracteres do SHA-1 saem do servidor)
export async function senhaVazada(senha) {
  if (process.env.CHECK_PWNED_PASSWORDS !== 'true') return false;
  const h = crypto.createHash('sha1').update(senha).digest('hex').toUpperCase();
  try {
    const r = await fetch('https://api.pwnedpasswords.com/range/' + h.slice(0, 5), {headers: {'Add-Padding': 'true'}, signal: AbortSignal.timeout(3000)});
    if (!r.ok) return false;
    return (await r.text()).split('\n').some(l => { const [suf, n] = l.trim().split(':'); return suf === h.slice(5) && +n > 0; });
  } catch { return false; }
}

// ---------- TOTP (RFC 6238), compatível com Google Authenticator, Microsoft Authenticator, Authy ----------
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32(buf) {
  let bits = 0, v = 0, out = '';
  for (const x of buf) { v = (v << 8) | x; bits += 8; while (bits >= 5) { out += B32[(v >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32[(v << (5 - bits)) & 31];
  return out;
}
export function deBase32(s) {
  let bits = 0, v = 0; const out = [];
  for (const c of String(s).toUpperCase().replace(/[^A-Z2-7]/g, '')) { v = (v << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(out);
}
export const novoSegredoTotp = () => base32(crypto.randomBytes(20));
export function codigoTotp(segredo, passo) {
  const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(passo));
  const h = crypto.createHmac('sha1', deBase32(segredo)).update(b).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1000000).padStart(6, '0');
}
export const passoAtual = () => Math.floor(Date.now() / 30000);
// aceita o código do passo atual e de um passo antes ou depois; não aceita um código já usado
export function conferirTotp(segredo, codigo, ultimoPasso) {
  const c = String(codigo || '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(c)) return null;
  const p = passoAtual();
  for (const d of [0, -1, 1]) {
    const passo = p + d;
    if (ultimoPasso != null && passo <= Number(ultimoPasso)) continue;
    const esperado = codigoTotp(segredo, passo);
    if (crypto.timingSafeEqual(Buffer.from(esperado), Buffer.from(c))) return passo;
  }
  return null;
}
export const uriTotp = (segredo, conta, emissor) => `otpauth://totp/${encodeURIComponent(emissor)}:${encodeURIComponent(conta)}?secret=${segredo}&issuer=${encodeURIComponent(emissor)}&algorithm=SHA1&digits=6&period=30`;

// códigos de recuperação do 2FA: 10 códigos de uso único, guardados só como hash
const RC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const normCodigo = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export function novosCodigos() {
  return Array.from({length: 10}, () => { const r = crypto.randomBytes(10); let s = ''; for (let i = 0; i < 10; i++) s += RC[r[i] % 32]; return s.slice(0, 5) + '-' + s.slice(5); });
}
export const hashCodigo = c => sha256('rc:' + normCodigo(c));
