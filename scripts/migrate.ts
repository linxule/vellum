import { installation } from './installation'

const database = installation().d1_databases.find(db => db.binding === 'DB')
if (!database?.database_id) throw new Error('Missing DB installation ID')
const proc = Bun.spawn(['bunx', 'cf', 'd1', 'migrations', 'apply', database.database_id,
  '--dir', 'migrations', '--table', 'd1_migrations', ...process.argv.slice(2)],
  { stdin: 'inherit', stdout: 'inherit', stderr: 'inherit' })
process.exit(await proc.exited)
