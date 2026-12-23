// Servidor: a Hostinger entra por server.cjs, que carrega este arquivo. Localmente: node server.cjs (ou node server.js).
// 1. confere as variáveis de ambiente  2. cria/atualiza as tabelas no MySQL  3. sobe o site na porta que a Hostinger indicar (PORT)
import http from 'node:http';

try {
  const {migrar} = await import('./src/migrar.js');
  const r = await migrar();
  if (!r.protegido) console.warn(JSON.stringify({nivel: 'aviso', msg: 'registro de auditoria sem trava no banco (o plano não permite gatilhos); a conferência por hash continua ativa'}));
  const {iniciar} = await import('./src/index.js');
  await iniciar();
} catch (e) {
  // o motivo completo vai para o log da Hostinger (hPanel › seu site › Deployments / Logs)
  console.error(JSON.stringify({nivel: 'erro', msg: 'o app não conseguiu iniciar', erro: e.message, codigo: e.code}));
  // Em vez de cair e reiniciar sem parar, mostra uma página simples dizendo o que falta configurar.
  // Só nomes de variáveis aparecem; nenhum valor, senha ou detalhe do banco.
  const config = /^(Variável de ambiente|DATA_ENCRYPTION|APP_ORIGIN|DATABASE_URL|Em produção|ALERT_WEBHOOK|[A-Z_]+ precisa)/.test(e.message || '');
  const banco = {ER_ACCESS_DENIED_ERROR: 'o banco recusou o usuário ou a senha de DATABASE_URL', ER_BAD_DB_ERROR: 'o banco indicado em DATABASE_URL não existe', ECONNREFUSED: 'o banco não respondeu (confira o endereço em DATABASE_URL: use 127.0.0.1)', ENOTFOUND: 'o endereço do banco em DATABASE_URL não foi encontrado', ETIMEDOUT: 'o banco demorou demais para responder'}[e.code];
  const motivo = config ? e.message : banco ? `Problema com o banco: ${banco}.` : 'Erro ao iniciar. Veja o log da Hostinger para o detalhe.';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const pagina = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Configuração pendente</title><body style="font:16px/1.5 system-ui,sans-serif;max-width:620px;margin:60px auto;padding:0 20px;color:#1d2939"><h1 style="font-size:22px">O controle financeiro ainda não está pronto</h1><p>${esc(motivo)}</p><p style="color:#667085">Ajuste em hPanel › seu site › Variáveis de ambiente (ou Conectar um banco de dados). Ao salvar, a Hostinger publica de novo e esta página some.</p></body></html>`;
  http.createServer((req, res) => {
    res.writeHead(503, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '120', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'"});
    res.end(pagina);
  }).listen(Number(process.env.PORT) || 3000);
  // problema passageiro no banco: sai depois de 2 minutos para a hospedagem reiniciar e tentar de novo
  if (!config) setTimeout(() => process.exit(1), 120000).unref();
}
