export const ProcesoInspeccion = () => {
  return (
    <section id='proceso' className='py-16 bg-white md:py-24'>
      <div className='container'>
        <div className='mb-12 text-center'>
          <h2 className='text-3xl font-bold tracking-tight sm:text-4xl'>
            Nuestro Proceso de Inspección
          </h2>
          <p className='max-w-3xl mx-auto mt-4 text-lg text-gray-600'>
            Un enfoque metódico y profesional para garantizar la seguridad de
            tus ascensores
          </p>
        </div>

        <div className='grid gap-8 md:grid-cols-2 lg:grid-cols-4'>
          <div className='text-center'>
            <div className='flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-sage-100'>
              <span className='text-2xl font-bold text-sage-600'>1</span>
            </div>
            <h3 className='mb-2 text-xl font-medium'>Solicitud</h3>
            <p className='text-gray-600'>
              Contacta con nosotros y programa tu inspección según tus
              necesidades.
            </p>
          </div>

          <div className='text-center'>
            <div className='flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-sage-100'>
              <span className='text-2xl font-bold text-sage-600'>2</span>
            </div>
            <h3 className='mb-2 text-xl font-medium'>Inspección</h3>
            <p className='text-gray-600'>
              Nuestros técnicos realizan una revisión exhaustiva de seguridad
              según normativa.
            </p>
          </div>

          <div className='text-center'>
            <div className='flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-sage-100'>
              <span className='text-2xl font-bold text-sage-600'>3</span>
            </div>
            <h3 className='mb-2 text-xl font-medium'>Informe</h3>
            <p className='text-gray-600'>
              Elaboramos un informe detallado con los resultados.
            </p>
          </div>

          <div className='text-center'>
            <div className='flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-sage-100'>
              <span className='text-2xl font-bold text-sage-600'>4</span>
            </div>
            <h3 className='mb-2 text-xl font-medium'>Certificación</h3>
            <p className='text-gray-600'>
              Emitimos el certificado oficial que acredita el cumplimiento
              normativo.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
