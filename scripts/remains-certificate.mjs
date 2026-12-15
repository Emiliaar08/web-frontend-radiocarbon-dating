import { createCA, createCert } from 'mkcert'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { hostname, networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'

const directory = new URL('../.certs/', import.meta.url)
mkdirSync(directory, { recursive: true })
const caKey = new URL('ca.key', directory)
const caCertificate = new URL('ca.crt', directory)
const ca = existsSync(caKey) && existsSync(caCertificate)
  ? { key: readFileSync(caKey, 'utf8'), cert: readFileSync(caCertificate, 'utf8') }
  : await createCA({
    organization: 'Radiocarbon Dating Local CA',
    countryCode: 'RU',
    state: 'Local',
    locality: 'Local',
    validity: 365,
  })

writeFileSync(caKey, ca.key, { mode: 0o600 })
writeFileSync(caCertificate, ca.cert)
const addresses = Object.values(networkInterfaces()).flat()
  .filter((address) => address?.family === 'IPv4' && !address.internal)
  .map((address) => address.address)
const localDomain = `${hostname().replace(/\.local$/i, '')}.local`
const domains = ['localhost', localDomain, '127.0.0.1', '::1', ...new Set(addresses)]
const certificate = await createCert({ ca, domains, validity: 365 })
writeFileSync(new URL('cert.key', directory), certificate.key, { mode: 0o600 })
writeFileSync(new URL('cert.crt', directory), certificate.cert + ca.cert)
console.log('Сертификат создан. Локальное приложение: https://localhost:3000')
console.log(`Адрес по имени компьютера в одной сети: https://${localDomain}:3000`)
for (const address of new Set(addresses)) console.log(`В локальной сети: https://${address}:3000`)
console.log(`Корневой сертификат для доверия на своих устройствах: ${fileURLToPath(caCertificate)}`)
console.log('После смены Wi-Fi перезапустите npm run dev:https. Корневой сертификат на iPhone повторно устанавливать не нужно.')
