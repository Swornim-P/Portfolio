import next from 'eslint-config-next'

const config = [{ ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', '_template/**'] }, ...next]

export default config

