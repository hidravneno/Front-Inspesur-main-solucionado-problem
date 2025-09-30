import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'

export const Hero = () => {
  return (
    <section className='relative'>
      <div className='absolute inset-0 z-0'>
        <img
          src='/images/hero.webp'
          alt='Ascensor moderno'
          className='h-full w-full object-cover brightness-[0.4]'
        />
      </div>
      <div className='container relative z-10 py-24 md:py-32 lg:py-40'>
        <div className='grid items-center gap-6 lg:grid-cols-2'>
          <div className='space-y-6'>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className='inline-block rounded-lg bg-sage-100 px-3 py-1 text-sm text-sage-800'
            >
              Inspecciones de Ascensores
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className='text-3xl font-bold tracking-tighter text-white sm:text-4xl md:text-5xl lg:text-6xl'
            >
              Elevamos la seguridad de tus ascensores
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className='max-w-[600px] text-gray-200 md:text-xl'
            >
              Somos especialistas en inspección y certificación de ascensores,
              garantizando el cumplimiento normativo y la seguridad de tus
              instalaciones.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <Link
                to='/landing/solicitud'
                className='rounded-md bg-sage-600 px-4 py-2 text-sm text-white hover:bg-sage-700 md:px-4 md:py-2 md:text-base'
              >
                Solicitar Inspección
              </Link>
            </motion.div>
          </div>
          <div className='hidden justify-end lg:flex'>
            <motion.img
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.8 }}
              src='/images/logo-rounded.webp'
              alt='INSPESUR Logo'
              className='max-w-[400px]'
            />
          </div>
        </div>
      </div>
    </section>
  )
}
