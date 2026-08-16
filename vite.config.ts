import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { securityTrainingMiddleware } from './security-training'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'local-security-training-fixtures',
      configureServer(server) {
        if (process.env.MEAL_MATCH_SECURITY_TRAINING === 'enabled') {
          server.middlewares.use(securityTrainingMiddleware())
        }
      },
    },
  ],
})
