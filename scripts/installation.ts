import { readFileSync } from 'node:fs'

/** JSONC to a value: drops // and block comments and trailing commas, leaving strings alone. */
export function parseJsonc(text: string): unknown {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '"') {
      const start = i
      for (i++; i < text.length && text[i] !== '"'; i++) if (text[i] === '\\') i++
      out += text.slice(start, i + 1)
    } else if (ch === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++
      out += '\n'
    } else if (ch === '/' && text[i + 1] === '*') {
      i = text.indexOf('*/', i + 2)
      if (i < 0) break
      i++
    } else {
      out += ch
    }
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, '$1'))
}

export function installation() {
  const file = new URL('../worker/wrangler.jsonc', import.meta.url)
  return parseJsonc(readFileSync(file, 'utf8')) as {
    name: string
    main: string
    compatibility_date: string
    compatibility_flags: string[]
    vars: Record<string, string>
    workers_dev: boolean
    routes?: { pattern: string; custom_domain?: boolean; zone_name?: string }[]
    observability: { enabled: boolean }
    assets: { directory: string; run_worker_first: boolean; binding: string }
    durable_objects: { bindings: { name: string; class_name: string }[] }
    kv_namespaces: { binding: string; id: string }[]
    d1_databases: { binding: string; database_name: string; database_id: string }[]
    analytics_engine_datasets: { binding: string; dataset: string }[]
    rules: { type: 'Text'; globs: string[]; fallthrough: boolean }[]
  }
}
