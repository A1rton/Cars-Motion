import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Only ship identity and pricing. Keep old sheets for regression checks.
const directory = new URL('./shared/configurators/', import.meta.url)
const models = readdirSync(directory).filter(file => file.endsWith('.json')).sort().map(file => {
  const { model, version, year, market, currency, basePrice, estimated } =
    JSON.parse(readFileSync(new URL(file, directory), 'utf8'))
  return [file.slice(0, -5), { model, version, year, market, currency, basePrice, estimated }]
})

export default defineConfig({ base: './', define: { __CATALOG_MODELS__: JSON.stringify(models) } })
