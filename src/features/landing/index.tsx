import { Contacto } from '@/features/landing/components/Contacto'
import { Footer } from '@/features/landing/components/Footer'
import { Header } from '@/features/landing/components/Header'
import { Hero } from '@/features/landing/components/Hero'
import { PorqueElegirnos } from '@/features/landing/components/PorqueElegirnos'
import { ProcesoInspeccion } from '@/features/landing/components/ProcesoInspeccion'
import { Servicios } from '@/features/landing/components/Servicios'

export default function LandingPage() {
  return (
    <div id='top' className='flex flex-col min-h-screen'>
      <Header />

      <main className='flex-1'>
        <Hero />
        <Servicios />
        <PorqueElegirnos />
        <ProcesoInspeccion />
        <Contacto />
      </main>

      <Footer />
    </div>
  )
}
