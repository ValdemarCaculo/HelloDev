import { RouterProvider } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ToastProvider } from './context/ToastContext'
import { ProgressProvider } from './context/ProgressContext'
import { router } from './routes/router'

export default function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <ToastProvider>
        <ProgressProvider>
          <RouterProvider router={router} />
        </ProgressProvider>
      </ToastProvider>
    </TooltipProvider>
  )
}
