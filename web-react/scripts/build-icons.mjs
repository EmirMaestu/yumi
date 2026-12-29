// Junta en un solo archivo los íconos de Tabler (trazo, 24 px) que usa la app.
// Escanea src/ buscando nombres literales `ti-...` y escribe src/generated/icons.ts con
// los trazos de cada uno: el componente <Icon/> los dibuja como SVG, sin fuente que bajar.
//
// Se corre solo en `dev` y `build` (ver package.json). A mano: npm run icons
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src')
const nodes = JSON.parse(readFileSync(join(ROOT, 'node_modules/@tabler/icons/tabler-nodes-outline.json'), 'utf8'))
const SKIP = new Set(['patio-ui', 'generated'])

function walk(dir, acc = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) { if (!SKIP.has(e)) walk(p, acc) }
    else if (/\.tsx?$/.test(e)) acc.push(p)
  }
  return acc
}

const used = new Set()
for (const f of walk(SRC)) for (const m of readFileSync(f, 'utf8').matchAll(/['"]ti-([a-z0-9-]+)['"]/g)) used.add(m[1])

const missing = [...used].filter((n) => !nodes[n])
if (missing.length) { console.error('✗ íconos que no existen en Tabler:', missing.join(', ')); process.exit(1) }

const names = [...used].sort()
const body = names.map((n) => `  'ti-${n}': ${JSON.stringify(nodes[n].map(([, a]) => a.d))},`).join('\n')
mkdirSync(join(SRC, 'generated'), { recursive: true })
writeFileSync(join(SRC, 'generated/icons.ts'), `// GENERADO por scripts/build-icons.mjs. No editar.
export const ICONS: Record<string, string[]> = {
${body}
}
`)
console.log(`✓ ${names.length} íconos`)
