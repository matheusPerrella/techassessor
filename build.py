"""Monta as duas versões do controle financeiro a partir das partes em src/.

Uso:  python build.py
Saída:
  dist/site-claude.html          versão que roda como artefato no Claude (usa window.claude: db, user, mcp, sample)
  dist/Controle financeiro.html  versão em arquivo, que roda em qualquer navegador e salva no localStorage
  server/public/pages/app.html   versão de produção (servidor próprio; também em servidor-hostinger/public): HTML + static/{boot,srv,app}.js,
                                 sem script embutido, para funcionar com a Content-Security-Policy rígida do servidor
"""
import json, re, shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
SRC, DIST = RAIZ / 'src', RAIZ / 'dist'
R = lambda f: (SRC / f).read_text(encoding='utf-8')

icons = R('icons.html')
a1 = R('a1.html').replace('<!--ICONS-->', icons, 1)
body = R('a2.html') + R('a3.html')
tsv = '\n'.join(l for l in R('i18n.tsv').split('\n') if l.count('\t') == 2)
partes = ['b1.js', 'b2.js', 'b3.js', 'b4.js', 'b5.js', 'b6.js', 'b7.js', 'b7a.js', 'bg.js', 'bi.js', 'b8.js']
js = ''.join(R(f) for f in partes).replace('I18N_TSV', json.dumps(tsv, ensure_ascii=False).replace('<', '\\u003c'), 1)

DIST.mkdir(exist_ok=True)
(DIST / 'site-claude.html').write_text(a1 + body + js, encoding='utf-8')

# versão em arquivo, zerada, para usar fora do Claude
la1 = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', a1, count=1)
o, n = 'Tudo o que você lançar fica salvo só na sua conta.', 'Tudo o que você lançar fica salvo neste navegador, só para você.'
assert o in body, 'texto de boas-vindas mudou: ajuste o build'
lbody = body.replace(o, n, 1)
ljs = js.replace("'Academia e esporte', 'Corrida', ", "'Academia e esporte', ", 1)
(DIST / 'Controle financeiro.html').write_text(la1 + lbody + R('local.tpl') + ljs, encoding='utf-8')

for f in ('site-claude.html', 'Controle financeiro.html'):
    print(f'{f}: {(DIST / f).stat().st_size // 1024} KB')

# ---------- versão de produção (servidor próprio) ----------
pa1 = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', a1, count=1)
pa1 = re.sub(r'<link rel="preconnect"[^>]*>\n?', '', pa1)
pa1 = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', '<link rel="stylesheet" href="/static/fontes.css">', pa1, count=1)
boot = []
def tira(m):
    boot.append(m.group(1))
    return '<script src="/static/boot.js"></script>' if len(boot) == 1 else ''
pa1 = re.sub(r'<script>(.*?)</script>\n?', tira, pa1, flags=re.S)
assert boot and 'fonts.g' not in pa1 and '<script>' not in pa1, 'o cabeçalho mudou: ajuste o build'
pbody = body.replace(o, 'Tudo o que você lançar fica guardado na sua conta, no servidor.', 1)
assert '<script' not in pbody, 'não use <script> embutido no corpo: a CSP do servidor bloqueia'
pjs = ljs.strip()
fim = pjs.rindex('</script>')
assert pjs.startswith('<script>') and pjs[fim:].replace('\n', '') == '</script></body></html>'
# o mesmo sistema vai para os dois servidores: o da VPS (server/) e o da hospedagem Hostinger (servidor-hostinger/)
for PUB in (RAIZ / 'server' / 'public', RAIZ / 'servidor-hostinger' / 'public'):
    if not PUB.parent.exists(): continue
    (PUB / 'pages').mkdir(parents=True, exist_ok=True); (PUB / 'static').mkdir(parents=True, exist_ok=True)
    (PUB / 'pages' / 'app.html').write_text(pa1 + pbody + '<script src="/static/srv.js"></script>\n<script src="/static/app.js"></script>\n</body>\n</html>\n', encoding='utf-8')
    (PUB / 'static' / 'app.js').write_text(pjs[len('<script>'):fim], encoding='utf-8')
    (PUB / 'static' / 'boot.js').write_text(';\n'.join(b.strip().rstrip(';') for b in boot) + ';\n', encoding='utf-8')
    shutil.copy(SRC / 'srv.js', PUB / 'static' / 'srv.js')
    print(f"{PUB.parent.name}/public/static/app.js: {(PUB / 'static' / 'app.js').stat().st_size // 1024} KB")

# ---------- pacote para a Hostinger ----------
# dist/controle-financeiro-hostinger.zip: é este arquivo que vai para a pasta public_html do site na Hostinger.
# Leva só o que o servidor precisa (sem node_modules, testes, logs ou arquivos .env com segredos).
import zipfile, datetime
HOST = RAIZ / 'servidor-hostinger'
if HOST.exists():
    FORA_PASTAS = {'node_modules', 'test', 'var', '.git', '__pycache__'}
    PERMITIDOS_ENV = {'.env.example'}
    pacote = RAIZ / 'dist' / 'controle-financeiro-hostinger.zip'
    pacote.parent.mkdir(exist_ok=True)
    n = 0
    with zipfile.ZipFile(pacote, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(HOST.rglob('*')):
            rel = f.relative_to(HOST)
            if not f.is_file() or FORA_PASTAS & set(rel.parts): continue
            if f.name.startswith('.env') and f.name not in PERMITIDOS_ENV: continue
            if f.name.endswith('.example') and f.name not in PERMITIDOS_ENV: continue
            z.write(f, rel.as_posix()); n += 1
    nomes = set(zipfile.ZipFile(pacote).namelist())
    assert {'server.cjs', 'server.js', 'package.json', 'package-lock.json', 'public/pages/app.html'} <= nomes, 'faltou arquivo no pacote da Hostinger'
    print(f"dist/{pacote.name}: {n} arquivos, {pacote.stat().st_size // 1024} KB — envie para public_html e peça o deploy")
