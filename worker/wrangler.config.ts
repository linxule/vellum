import { defineWranglerConfig } from 'wrangler/experimental-config'
import { installation } from '../scripts/installation.ts'

const site = installation()
export default defineWranglerConfig({ rules: site.rules, assetsDirectory: site.assets.directory })
