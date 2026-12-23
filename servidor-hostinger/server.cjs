// Arquivo de entrada na Hostinger (Entry file: server.cjs).
// O servidor da Hostinger (LiteSpeed) carrega o app com require(), que não aceita módulos com "await" no topo.
// Por isso esta entrada é CommonJS e só carrega o servidor de verdade (server.js) com import().
import('./server.js').catch(e => {
  console.error(JSON.stringify({nivel: 'erro', msg: 'o app não conseguiu carregar', erro: e && e.message}));
  process.exit(1);
});
