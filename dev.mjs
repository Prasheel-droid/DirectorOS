import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    host: { type: 'string' },
    port: { type: 'string' },
    strictPort: { type: 'boolean' },
  },
})
process.env.DIRECTOROS_DEMO = '1'
if (values.port) process.env.PORT = values.port
if (values.host) process.env.DIRECTOROS_HOST = values.host
await import('./server.mjs')
