import { fileURLToPath, URL } from 'node:url'
import { mergeConfig, defineConfig } from 'vite'
import baseConfig from './vite.config'

const mock = (name: string) => fileURLToPath(new URL(`./e2e/mocks/${name}.ts`, import.meta.url))

export default mergeConfig(
  baseConfig,
  defineConfig({
    resolve: {
      alias: [
        { find: /^(\.\.\/|\.\/)utils\/firebase$/, replacement: mock('firebase') },
        { find: 'firebase/auth', replacement: mock('auth') },
        { find: 'firebase/firestore', replacement: mock('firestore') },
      ],
    },
  }),
)
