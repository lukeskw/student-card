import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App'
import QueryAuthBoundary from './components/QueryAuthBoundary'
import { queryClient } from './utils/queryClient'

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <QueryAuthBoundary />
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
