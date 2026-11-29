import { RouterProvider } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import { ProgressProvider } from './context/ProgressContext'
import { router } from './routes/router'

export default function App() {
  return (
    <ToastProvider>
      <ProgressProvider>
        <RouterProvider router={router} />
      </ProgressProvider>
    </ToastProvider>
  )
}
