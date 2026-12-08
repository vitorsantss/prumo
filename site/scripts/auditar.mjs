import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PAGINAS = ['', 'docs/a-ideia/', 'docs/estado-atual/', 'docs/referencias/', 'docs/design/componentes/seletor-de-idioma/', 'en/docs/adr/0001-arquivos-como-fonte-da-verdade/'];
const MODOS = ['mobile', 'desktop'];
const MINIMO = 90;
const base = (process.env.PRUMO_SITE_BASE ?? '/prumo').replace(/\/?$/, '/');
const origem = process.argv[2] ?? `http://localhost:4321${base}`;
const pasta = process.env.PRUMO_AUDITORIA_SAIDA ?? mkdtempSync(join(tmpdir(), 'prumo-auditoria-'));
mkdirSync(pasta, { recursive: true });

const servidor = process.argv[2] ? null : spawn('npx', ['astro', 'preview', '--port', '4321'], { stdio: 'ignore' });
if (servidor) await new Promise((pronto) => setTimeout(pronto, 3000));

const notas = [];
const abaixo = [];
try {
  for (const pagina of PAGINAS) {
    for (const modo of MODOS) {
      const saida = join(pasta, `${pagina.replaceAll('/', '_') || 'inicio'}-${modo}.json`);
      execFileSync('npx', [
        '--yes', 'lighthouse@13', `${origem}${pagina}`,
        ...(modo === 'desktop' ? ['--preset=desktop'] : []),
        '--quiet', '--output=json', `--output-path=${saida}`,
        '--chrome-flags=--headless=new --no-sandbox',
      ], { stdio: 'ignore' });
      const { categories } = JSON.parse(readFileSync(saida, 'utf8'));
      const categoria = Object.values(categories).map((c) => [c.title, Math.round((c.score ?? 0) * 100)]);
      const linha = `${(pagina || '/').padEnd(52)} ${modo.padEnd(8)} ${categoria.map(([t, n]) => `${t} ${n}`).join(' · ')}`;
      console.log(linha);
      notas.push(linha);
      categoria.filter(([, n]) => n < MINIMO).forEach(([t, n]) => abaixo.push(`${pagina || '/'} (${modo}): ${t} ${n}`));
    }
  }
} finally {
  servidor?.kill();
  writeFileSync(join(pasta, 'notas.txt'), notas.join('\n') + '\n');
  writeFileSync(join(pasta, 'abaixo.txt'), abaixo.map((l) => `${l}\n`).join(''));
}

if (abaixo.length) {
  console.error(`\nAbaixo de ${MINIMO}:\n${abaixo.join('\n')}\nRelatórios completos em ${pasta}`);
  process.exit(1);
}
console.log(`\nTudo acima de ${MINIMO}. Relatórios completos em ${pasta}`);
