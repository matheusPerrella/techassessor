// Cria e atualiza as tabelas no MySQL/MariaDB. Roda sozinho toda vez que o app sobe (server.js):
// o que já foi aplicado fica anotado na tabela "migracoes" e não roda de novo.
import {pool} from './db.js';
import {log} from './util.js';

const T = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin';
const AGORA = 'DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)';
const DONO = 'FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE';

const MIGRACOES = [
  {versao: '001_inicial', passos: [
    `CREATE TABLE IF NOT EXISTS usuarios (
      id CHAR(36) NOT NULL PRIMARY KEY,
      usuario VARCHAR(30) NOT NULL,
      email VARCHAR(254) NOT NULL,
      nome VARCHAR(60) NOT NULL,
      tel VARCHAR(25) NOT NULL DEFAULT '',
      foto MEDIUMTEXT NULL,
      papel VARCHAR(10) NOT NULL DEFAULT 'usuario',
      situacao VARCHAR(10) NOT NULL DEFAULT 'ativo',
      senha_hash VARCHAR(255) NULL,
      totp_cifrado VARBINARY(255) NULL,
      totp_pendente VARBINARY(255) NULL,
      totp_chave VARCHAR(16) NULL,
      totp_ativo TINYINT(1) NOT NULL DEFAULT 0,
      totp_ultimo_passo BIGINT NULL,
      falhas_login INT NOT NULL DEFAULT 0,
      bloqueado_ate DATETIME(3) NULL,
      senha_trocada_em DATETIME(3) NULL,
      ultimo_login DATETIME(3) NULL,
      criado_em ${AGORA},
      atualizado_em ${AGORA},
      UNIQUE KEY usuarios_usuario (usuario),
      UNIQUE KEY usuarios_email (email),
      CONSTRAINT usuarios_papel CHECK (papel IN ('usuario', 'admin')),
      CONSTRAINT usuarios_situacao CHECK (situacao IN ('ativo', 'bloqueado', 'pendente'))
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS codigos_recuperacao (
      usuario_id CHAR(36) NOT NULL,
      codigo_hash BINARY(32) NOT NULL,
      usado_em DATETIME(3) NULL,
      PRIMARY KEY (usuario_id, codigo_hash),
      ${DONO}
    ) ${T}`,
    // só o hash do token da sessão fica gravado; o token mesmo só existe no cookie do navegador
    `CREATE TABLE IF NOT EXISTS sessoes (
      id CHAR(36) NOT NULL PRIMARY KEY,
      usuario_id CHAR(36) NOT NULL,
      token_hash BINARY(32) NOT NULL,
      etapa VARCHAR(10) NOT NULL,
      tentativas_2fa INT NOT NULL DEFAULT 0,
      criada_em ${AGORA},
      visto_em ${AGORA},
      expira_em DATETIME(3) NOT NULL,
      encerrada_em DATETIME(3) NULL,
      motivo_fim VARCHAR(40) NULL,
      ip VARCHAR(64) NULL,
      navegador VARCHAR(300) NULL,
      UNIQUE KEY sessoes_token (token_hash),
      KEY sessoes_usuario (usuario_id, encerrada_em),
      CONSTRAINT sessoes_etapa CHECK (etapa IN ('2fa', 'config2fa', 'ok')),
      ${DONO}
    ) ${T}`,
    // tokens de uso único: troca de senha, confirmação de e-mail e convite
    `CREATE TABLE IF NOT EXISTS tokens (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      usuario_id CHAR(36) NOT NULL,
      tipo VARCHAR(10) NOT NULL,
      token_hash BINARY(32) NOT NULL,
      expira_em DATETIME(3) NOT NULL,
      usado_em DATETIME(3) NULL,
      criado_em ${AGORA},
      UNIQUE KEY tokens_hash (token_hash),
      CONSTRAINT tokens_tipo CHECK (tipo IN ('senha', 'email', 'convite')),
      ${DONO}
    ) ${T}`,
    // contadores: número da sincronização dos dados e trava da corrente de auditoria
    `CREATE TABLE IF NOT EXISTS contadores (
      nome VARCHAR(20) NOT NULL PRIMARY KEY,
      valor BIGINT NOT NULL DEFAULT 0
    ) ${T}`,
    `INSERT IGNORE INTO contadores (nome, valor) VALUES ('docs', 0), ('auditoria', 0), ('instalacao', 0)`,
    // dados financeiros: um documento por caminho, cifrado com AES-256-GCM
    `CREATE TABLE IF NOT EXISTS docs (
      usuario_id CHAR(36) NOT NULL,
      caminho VARCHAR(60) NOT NULL,
      dados MEDIUMBLOB NULL,
      chave VARCHAR(16) NULL,
      tamanho INT NOT NULL DEFAULT 0,
      excluido TINYINT(1) NOT NULL DEFAULT 0,
      seq BIGINT NOT NULL,
      atualizado_em ${AGORA},
      PRIMARY KEY (usuario_id, caminho),
      KEY docs_seq (usuario_id, seq),
      ${DONO}
    ) ${T}`,
    // registro de auditoria encadeado por hash: mudar ou apagar uma linha quebra a corrente
    `CREATE TABLE IF NOT EXISTS auditoria (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      em DATETIME(3) NOT NULL,
      ator_id CHAR(36) NULL,
      ator VARCHAR(60) NULL,
      categoria VARCHAR(10) NOT NULL,
      acao VARCHAR(60) NOT NULL,
      alvo_tipo VARCHAR(20) NULL,
      alvo_id VARCHAR(80) NULL,
      ip VARCHAR(64) NULL,
      detalhes LONGTEXT NOT NULL,
      hash_anterior BINARY(32) NOT NULL,
      hash BINARY(32) NOT NULL,
      KEY auditoria_em (em),
      KEY auditoria_acao (acao, em),
      CONSTRAINT auditoria_categoria CHECK (categoria IN ('seguranca', 'admin', 'dados'))
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS alertas (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      em ${AGORA},
      ultimo_em ${AGORA},
      nivel VARCHAR(10) NOT NULL,
      tipo VARCHAR(40) NOT NULL,
      mensagem VARCHAR(500) NOT NULL,
      vezes INT NOT NULL DEFAULT 1,
      resolvido_em DATETIME(3) NULL,
      resolvido_por CHAR(36) NULL,
      KEY alertas_abertos (tipo, resolvido_em),
      CONSTRAINT alertas_nivel CHECK (nivel IN ('info', 'aviso', 'critico'))
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS ajustes (
      chave VARCHAR(40) NOT NULL PRIMARY KEY,
      valor LONGTEXT NOT NULL,
      atualizado_em ${AGORA},
      atualizado_por CHAR(36) NULL
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS uso_diario (
      dia DATE NOT NULL,
      chave VARCHAR(60) NOT NULL,
      vezes INT NOT NULL DEFAULT 0,
      PRIMARY KEY (dia, chave)
    ) ${T}`,
    `CREATE TABLE IF NOT EXISTS integracoes (
      nome VARCHAR(40) NOT NULL PRIMARY KEY,
      ultimo_ok DATETIME(3) NULL,
      ultima_falha DATETIME(3) NULL,
      erro VARCHAR(300) NULL,
      falhas_seguidas INT NOT NULL DEFAULT 0
    ) ${T}`,
  ]},
];

// Proteção extra do registro de auditoria: o banco recusa UPDATE e DELETE nele.
// Alguns planos compartilhados não deixam criar gatilhos; nesse caso o app segue funcionando e
// a corrente de hashes continua mostrando qualquer alteração (Admin › Registro › Conferir).
const GATILHOS = [
  ['auditoria_sem_update', `CREATE TRIGGER auditoria_sem_update BEFORE UPDATE ON auditoria FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'o registro de auditoria não pode ser alterado nem apagado'`],
  ['auditoria_sem_delete', `CREATE TRIGGER auditoria_sem_delete BEFORE DELETE ON auditoria FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'o registro de auditoria não pode ser alterado nem apagado'`],
];

export async function migrar() {
  const c = await pool.getConnection();
  try {
    const [[lk]] = await c.query("SELECT GET_LOCK('cf_migracoes', 30) AS ok");
    if (!lk.ok) throw new Error('outra instância está atualizando o banco; tente de novo em instantes');
    try {
      await c.query(`CREATE TABLE IF NOT EXISTS migracoes (versao VARCHAR(60) NOT NULL PRIMARY KEY, em ${AGORA}) ${T}`);
      const [feitas] = await c.query('SELECT versao FROM migracoes');
      const ja = new Set(feitas.map(r => r.versao));
      for (const m of MIGRACOES) {
        if (ja.has(m.versao)) continue;
        for (const p of m.passos) await c.query(p);
        await c.query('INSERT INTO migracoes (versao) VALUES (?)', [m.versao]);
        log('info', 'migração aplicada', {versao: m.versao});
      }
      const [tem] = await c.query('SELECT TRIGGER_NAME AS n FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = DATABASE() AND EVENT_OBJECT_TABLE = ?', ['auditoria']);
      const existentes = new Set(tem.map(r => r.n));
      let protegido = true;
      for (const [nome, sql] of GATILHOS) {
        if (existentes.has(nome)) continue;
        try { await c.query(sql); } catch (e) { protegido = false; log('aviso', 'não foi possível criar a trava do registro de auditoria no banco; a conferência por hash continua valendo', {gatilho: nome, erro: e.code || e.message}); }
      }
      return {protegido};
    } finally { await c.query("SELECT RELEASE_LOCK('cf_migracoes')"); }
  } finally { c.release(); }
}
