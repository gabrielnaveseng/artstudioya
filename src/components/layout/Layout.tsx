import { Outlet } from 'react-router-dom'
import { useSeoMeta } from '../../hooks/useSeoMeta'
import { Footer } from './Footer'
import { Header } from './Header'

export function Layout() {
  useSeoMeta()
  return (
    <div className="min-h-screen bg-linen text-ink">
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
