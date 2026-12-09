import { installation } from './installation'

const database = installation().d1_databases.find(db => db.binding === 'DB')
if (!database?.database_id) throw new Error('Missing DB installation ID')
// Wrangler defaulted to local execution; cf defaults to remote. Preserve both the
// default and existing callers of `bun run migrate --remote`.
const args = process.argv.slice(2)
const remote = args.includes('--remote')
if (remote && args.includes('--local')) throw new Error('Choose either --local or --remote')
const target = remote ? [] : ['--local']
const options = args.filter(arg => arg !== '--local' && arg !== '--remote')
const proc = Bun.spawn(['bunx', 'cf', 'd1', 'migrations', 'apply', database.database_id,
  '--dir', 'migrations', '--table', 'd1_migrations', ...target, ...options],
  { stdin: 'inherit', stdout: 'inherit', stderr: 'inherit' })
process.exit(await proc.exited)
