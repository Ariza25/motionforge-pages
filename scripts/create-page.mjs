import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const presetsDir = path.join(rootDir, 'src', 'presets');

const BASE_TEMPLATES = {
  'aura-studio': { file: 'auraStudio.ts', exportName: 'auraStudioPreset' },
  'lumiere-atelier': { file: 'lumiereAtelier.ts', exportName: 'lumiereAtelierPreset' },
  'rafael-minisite': { file: 'rafaelMiniSite.ts', exportName: 'rafaelMiniSitePreset' },
};

function parseArgs(argv) {
  const args = {};
  const positional = [];

  for (const item of argv) {
    if (!item.startsWith('--')) {
      positional.push(item);
      continue;
    }
    const eqIndex = item.indexOf('=');
    if (eqIndex === -1) {
      args[item.slice(2)] = 'true';
    } else {
      args[item.slice(2, eqIndex)] = item.slice(eqIndex + 1);
    }
  }

  return {
    name: args.name || positional[0] || process.env.npm_config_name,
    base: args.base || positional[1] || process.env.npm_config_base || 'aura-studio',
    niche: args.niche || positional[2] || process.env.npm_config_niche || 'Negócio Local',
    slug: args.slug || positional[3] || process.env.npm_config_slug,
    help: Boolean(args.help),
  };
}

function toSlug(input) {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toCamelCase(slug) {
  return slug.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase());
}

function getInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'LP';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const args = parseArgs(process.argv.slice(2));
const rawName = args.name;
const baseKey = args.base || 'aura-studio';
const niche = args.niche || 'Negócio Local';

if (!rawName || args.help) {
  console.log(`
MotionForge Pages — Gerador de Nova Página Comercial

Uso:
  node scripts/create-page.mjs --name="Clinica Solaris" --base=lumiere-atelier --niche="Odontologia"
  npm run new:page "Clinica Solaris" lumiere-atelier "Odontologia"

Parâmetros:
  --name   Nome da marca/cliente (obrigatório)
  --slug   Slug customizado (opcional, gerado do nome por padrão)
  --base   Template base: aura-studio | lumiere-atelier | rafael-minisite (padrão: aura-studio)
  --niche  Nicho/segmento exibido no cabeçalho (opcional)
`);
  process.exit(args.help ? 0 : 1);
}

if (!BASE_TEMPLATES[baseKey]) {
  console.error(`Base inválida: "${baseKey}". Use: ${Object.keys(BASE_TEMPLATES).join(', ')}`);
  process.exit(1);
}

const slug = toSlug(args.slug || rawName);
if (!slug) {
  console.error('Não foi possível gerar um slug válido.');
  process.exit(1);
}

const camelName = toCamelCase(slug);
const exportName = `${camelName}Preset`;
const targetFile = path.join(presetsDir, `${camelName}.ts`);

if (fs.existsSync(targetFile)) {
  console.error(`Já existe um preset em: ${targetFile}`);
  process.exit(1);
}

const baseMeta = BASE_TEMPLATES[baseKey];
let templateContent = fs.readFileSync(path.join(presetsDir, baseMeta.file), 'utf8');

const safeName = rawName.replace(/'/g, "\\'");
const safeNiche = niche.replace(/'/g, "\\'");
const initials = getInitials(rawName);

templateContent = templateContent
  .replace(`export const ${baseMeta.exportName}: SiteConfig =`, `export const ${exportName}: SiteConfig =`)
  .replace(/slug:\s*'[^']*'/, `slug: '${slug}'`)
  .replace(/presetLabel:\s*'[^']*'/, `presetLabel: '${safeName.slice(0, 18)}'`)
  .replace(/niche:\s*'[^']*'/, `niche: '${safeNiche}'`)
  .replace(/name:\s*'[^']*'/, `name: '${safeName}'`)
  .replace(/mark:\s*'[^']*'/, `mark: '${initials}'`)
  .replace(/title:\s*'[^']*'/, `title: '${safeName} — Página Oficial'`);

fs.writeFileSync(targetFile, templateContent, 'utf8');

const indexPath = path.join(presetsDir, 'index.ts');
let indexContent = fs.readFileSync(indexPath, 'utf8');

const importLine = `import { ${exportName} } from './${camelName}';`;
if (!indexContent.includes(importLine)) {
  indexContent = indexContent.replace(
    '// @PRESETS_IMPORTS',
    `${importLine}\n// @PRESETS_IMPORTS`
  );
  indexContent = indexContent.replace(
    '// @PRESETS_LIST',
    `${exportName},\n  // @PRESETS_LIST`
  );
  fs.writeFileSync(indexPath, indexContent, 'utf8');
}

console.log(`
Preset criado com sucesso!
- Arquivo: src/presets/${camelName}.ts
- Preview: http://localhost:5173/?preset=${slug}

Para gerar o build comercial exclusivo deste cliente (sem a barra de troca de temas):
PowerShell:
  $env:VITE_DEFAULT_PRESET="${slug}"; $env:VITE_SHOW_STUDIO_BAR="false"; npm run build
`);
