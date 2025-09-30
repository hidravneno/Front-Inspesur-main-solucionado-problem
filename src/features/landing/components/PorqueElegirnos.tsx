import { Clock, FileCheck, Shield } from 'lucide-react'

export const PorqueElegirnos = () => {
  return (
    <section
      id='beneficios'
      className='py-16 bg-gradient-to-b from-sage-50 to-white md:py-24'
    >
      <div className='container'>
        <div className='mb-16 text-center'>
          <h2 className='text-3xl font-bold tracking-tight sm:text-4xl'>
            ¿Por qué elegir INSPESUR?
          </h2>
        </div>

        <div className='relative'>
          {/* Imagen flotante */}
          <div className='absolute right-0 z-10 hidden w-64 h-64 -top-20 lg:block'>
            <div className='w-full h-full p-4 bg-white border-4 rounded-full shadow-xl border-sage-100'>
              <img
                src='/images/servicio.webp'
                alt='Servicio de inspección'
                className='object-contain w-full h-full'
              />
            </div>
          </div>

          {/* Contenido principal */}
          <div className='overflow-hidden bg-white shadow-lg rounded-xl'>
            <div className='pt-4 pb-8 px-4 md:pt-6 md:pb-12 md:px-8'>

              <div className='max-w-4xl'>
               
                <p className='mt-6 text-lg leading-relaxed text-gray-700'>
  Aunque somos una empresa joven, contamos con una sólida experiencia en el sector, aportando un enfoque dinámico, profesional y cercano a cada inspección.
</p>
<p className='mt-4 text-lg leading-relaxed text-gray-700'>
  <strong className='font-medium text-sage-700'>Nuestra misión</strong> es elevar los estándares de calidad y seguridad a través de un servicio ágil, transparente y eficiente. <strong className='font-medium text-sage-700'>Creemos en la innovación</strong> y en la mejora continua, cumpliendo siempre con la normativa vigente.
</p>


                <p className='mt-6 text-xl font-medium leading-relaxed text-sage-700'>
                  Si buscas un equipo comprometido, con experiencia y pasión por
                  su trabajo, estás en el lugar adecuado.
                </p>
              </div>
            </div>

            <div className='p-8 bg-sage-50 md:p-12 lg:p-16'>
              <div className='grid gap-8 md:grid-cols-3'>
                <div className='flex flex-col'>
                  <div className='flex items-center mb-4'>
                    <div className='flex items-center justify-center w-12 h-12 mr-4 rounded-full bg-sage-600'>
                      <Shield className='w-6 h-6 text-white' />
                    </div>
                    <h3 className='text-xl font-bold text-sage-800'>
                      Compromiso con la seguridad y calidad
                    </h3>
                  </div>
                  <p className='mt-2 text-gray-700'>
                    Garantizamos el cumplimiento de todas las normativas
                    vigentes.
                  </p>
                </div>

                <div className='flex flex-col'>
                  <div className='flex items-center mb-4'>
                    <div className='flex items-center justify-center w-12 h-12 mr-4 rounded-full bg-sage-600'>
                      <Clock className='w-6 h-6 text-white' />
                    </div>
                    <h3 className='text-xl font-bold text-sage-800'>
                      Experiencia con enfoque joven y dinámico
                    </h3>
                  </div>
                  <p className='mt-2 text-gray-700'>
                    Combinamos conocimiento técnico con un servicio ágil y
                    cercano.
                  </p>
                </div>

                <div className='flex flex-col'>
                  <div className='flex items-center mb-4'>
                    <div className='flex items-center justify-center w-12 h-12 mr-4 rounded-full bg-sage-600'>
                      <FileCheck className='w-6 h-6 text-white' />
                    </div>
                    <h3 className='text-xl font-bold text-sage-800'>
                      Innovación y mejora continua
                    </h3>
                  </div>
                  <p className='mt-2 text-gray-700'>
                    Nos mantenemos actualizados para ofrecer el mejor servicio
                    posible.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Imagen móvil (visible solo en móvil) */}
          <div className='flex justify-center mt-8 lg:hidden'>
            <div className='w-40 h-40 p-3 bg-white border-4 rounded-full shadow-lg border-sage-100'>
              <img
                src='/images/servicio.webp'
                alt='Servicio de inspección'
                className='object-contain w-full h-full'
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
