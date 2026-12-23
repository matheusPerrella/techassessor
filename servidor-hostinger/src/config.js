// Configuração lida só de variáveis de ambiente. Nenhum segredo fica no código.
const env = process.env;
const prod = env.NODE_ENV === 'production';

function obrigatoria(nome) {
  const v = env[nome];
  if (!v || !String(v).trim()) throw new Error(`Variável de ambiente obrigatória ausente: ${nome}`);
  return String(v).trim();
}
const int = (nome, padrao, min, max) => {
  const v = env[nome] == null || env[nome] === '' ? padrao : Number(env[nome]);
  if (!Number.isInteger(v) || v < min || v > max) throw new Error(`${nome} precisa ser um número inteiro entre ${min} e ${max}.`);
  return v;
};

// Endereço do banco. O normal é DATABASE_URL (o assistente "Conectar um banco de dados" da Hostinger preenche sozinho).
// Se vierem as partes separadas (DB_HOST, DB_USER…), o endereço é montado a partir delas.
function bancoUrl() {
  if (env.DATABASE_URL && String(env.DATABASE_URL).trim()) return String(env.DATABASE_URL).trim();
  const p = (...n) => n.map(k => env[k]).find(v => v != null && String(v).trim() !== '');
  const host = p('DB_HOST', 'MYSQL_HOST'), user = p('DB_USER', 'DB_USERNAME', 'MYSQL_USER'), nome = p('DB_NAME', 'DB_DATABASE', 'MYSQL_DATABASE');
  if (!host || !user || !nome) return obrigatoria('DATABASE_URL');
  const senha = p('DB_PASSWORD', 'DB_PASS', 'MYSQL_PASSWORD') || '', porta = p('DB_PORT', 'MYSQL_PORT') || '3306';
  return `mysql://${encodeURIComponent(user)}:${encodeURIComponent(senha)}@${host}:${porta}/${encodeURIComponent(nome)}`;
}

// Chaves de criptografia dos dados: "id1:base64,id2:base64" (32 bytes cada). A ativa cifra; as outras só decifram.
function chaves() {
  const lista = obrigatoria('DATA_ENCRYPTION_KEYS').split(',').map(s => s.trim()).filter(Boolean);
  const m = new Map();
  for (const item of lista) {
    const i = item.indexOf(':');
    const id = item.slice(0, i), b = Buffer.from(item.slice(i + 1), 'base64');
    if (i < 1 || !/^[a-z0-9]{1,16}$/i.test(id) || b.length !== 32) throw new Error('DATA_ENCRYPTION_KEYS inválida: use id:chave_base64_de_32_bytes, separadas por vírgula.');
    m.set(id, b);
  }
  const ativa = obrigatoria('DATA_ENCRYPTION_KEY_ID');
  if (!m.has(ativa)) throw new Error('DATA_ENCRYPTION_KEY_ID não está em DATA_ENCRYPTION_KEYS.');
  return {mapa: m, ativa};
}

export const cfg = {
  prod,
  porta: int('PORT', 3000, 1, 65535),
  origem: obrigatoria('APP_ORIGIN').replace(/\/$/, ''),
  bancoUrl: bancoUrl(),
  proxyConfiavel: int('TRUST_PROXY', 0, 0, 5),
  chaves: chaves(),
  sessaoInativaMin: int('SESSION_IDLE_MINUTES', 30, 5, 240),
  sessaoMaxHoras: int('SESSION_MAX_HOURS', 12, 1, 168),
  cadastroAberto: env.ALLOW_SIGNUP === 'true',
  smtp: env.SMTP_HOST ? {host: env.SMTP_HOST, port: int('SMTP_PORT', 587, 1, 65535), secure: env.SMTP_SECURE === 'true', user: env.SMTP_USER || '', pass: env.SMTP_PASS || ''} : null,
  remetente: env.MAIL_FROM || 'Controle financeiro <nao-responda@localhost>',
  caixaDev: prod ? null : (env.MAIL_OUTBOX_DIR || 'var/outbox'),
  brapiToken: env.BRAPI_TOKEN || '',
  coingeckoKey: env.COINGECKO_API_KEY || '',
  cotacoesLimiteDia: int('QUOTES_DAILY_LIMIT', 500, 10, 1000000),
  alertaEmail: env.ALERT_EMAIL || '',
  alertaWebhook: env.ALERT_WEBHOOK_URL || '',
  // código para criar o primeiro administrador pela página /instalar (só vale com 24+ caracteres)
  codigoInstalacao: String(env.SETUP_TOKEN || '').trim(),
  versao: env.APP_VERSION || '1.0.0',
};

if (cfg.codigoInstalacao && cfg.codigoInstalacao.length < 24) console.warn(JSON.stringify({nivel: 'aviso', msg: 'SETUP_TOKEN tem menos de 24 caracteres e foi ignorado.'}));
if (!/^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(cfg.origem)) throw new Error('APP_ORIGIN precisa ser só a origem, como https://financas.seudominio.com.br');
if (prod) {
  if (!cfg.origem.startsWith('https://')) throw new Error('Em produção, APP_ORIGIN precisa começar com https://');
  if (!cfg.smtp) console.warn(JSON.stringify({nivel: 'aviso', msg: 'SMTP_HOST não configurado: recuperação de senha e alertas por e-mail não vão funcionar.'}));
  if (cfg.alertaWebhook && !cfg.alertaWebhook.startsWith('https://')) throw new Error('ALERT_WEBHOOK_URL precisa usar https://');
  if (!cfg.proxyConfiavel) console.warn(JSON.stringify({nivel: 'aviso', msg: 'TRUST_PROXY não configurado: na Hostinger use TRUST_PROXY=1 para o IP de quem acessa aparecer certo.'}));
}
