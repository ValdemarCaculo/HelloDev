import { Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'
import Navbar from '../components/navigation/Navbar'
import Footer from '../components/navigation/Footer'
import PageLoader from '../components/ui/PageLoader'

export default function MainLayout() {
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Saltar para o conteúdo
      </a>
      <Navbar />
      <main id="conteudo" tabIndex={-1} style={{ outline: 'none', minHeight: 'calc(100dvh - var(--nav-h))' }}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  )
}

export function BareLayout() {
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Saltar para o conteúdo
      </a>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
      <ScrollRestoration />
    </>
  )
}
