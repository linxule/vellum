import { execFileSync } from 'node:child_process'
import { bindings, defineConfig, exports, triggers } from 'cf/config'
import { installation } from '../scripts/installation.ts'

const site = installation()
const routes = site.routes ?? []
export default defineConfig({
  worker: {
    name: site.name,
    entrypoint: site.main,
    compatibilityDate: site.compatibility_date,
    compatibilityFlags: site.compatibility_flags,
    observability: site.observability,
    workersDev: site.workers_dev,
    domains: routes.filter(route => route.custom_domain).map(route => route.pattern),
    triggers: routes.filter(route => !route.custom_domain).map(route => triggers.fetch({ pattern: route.pattern, zone: route.zone_name })),
    assets: { runWorkerFirst: site.assets.run_worker_first },
    env: {
      ...Object.fromEntries(Object.entries(site.vars).map(([key, value]) => [key, bindings.text(value)])),
      BUILD_SHA: bindings.text(execFileSync('git', ['rev-parse', 'HEAD'], { cwd: new URL('.', import.meta.url), encoding: 'utf8' }).trim()),
      ...Object.fromEntries(site.kv_namespaces.map(kv => [kv.binding, bindings.kv({ id: kv.id })])),
      ...Object.fromEntries(site.d1_databases.map(db => [db.binding, bindings.d1({ name: db.database_name, id: db.database_id })])),
      ...Object.fromEntries(site.analytics_engine_datasets.map(ds => [ds.binding, bindings.analyticsEngineDataset({ name: ds.dataset })])),
      ...Object.fromEntries(site.durable_objects.bindings.map(obj => [obj.name, bindings.durableObject({ worker: site.name, exportName: obj.class_name })])),
      [site.assets.binding]: bindings.assets(),
    },
    exports: { RateLimiterDO: exports.durableObject({ storage: 'sqlite' }) },
  },
})
