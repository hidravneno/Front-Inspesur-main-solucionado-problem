import { Footer } from '@/features/landing/components/Footer'

export default function PoliticaDeCalidad() {
  return (
    <div className='flex flex-col min-h-screen' id='top'>
      <main className='flex-grow bg-white'>
        <div className='container px-4 py-12 mx-auto md:px-6'>
          <div className='max-w-3xl mx-auto'>
            <h1 className='mb-8 text-3xl font-bold text-green-600'>
              POLÍTICA DE CALIDAD DE INSPESUR
            </h1>

            <div className='space-y-6 text-black'>

              <p className='font-medium text-green-600'>
                En síntesis, la política de calidad de se basa en los siguientes
                principios:
              </p>

              <p>
                La Dirección se compromete a respetar en todo momento la buena
                práctica profesional y calidad del servicio de inspección de
                ascensores. Para ello se compromete a que el servicio de
                inspección se realice siguiendo los métodos establecidos y los
                requisitos del cliente y normativas aplicables.
              </p>

              <p>
                La Dirección se compromete a abordar y garantizar la
                competencia, la imparcialidad y la operación coherente del
                organismo de control.
              </p>

              <p>
                El Sistema de Calidad tiene por finalidad dar confianza al
                personal y clientes respecto a la calidad del servicio prestado
                y debe utilizarse por todo el personal como una herramienta para
                el logro de los objetivos fijados.
              </p>

              <p>
                La Dirección pone todo su empeño e interés, en que el personal
                del organismo de control asuma la presente política como propia,
                conozca e implante los documentos del sistema de calidad que le
                sean de aplicación y entienda este punto como un requisito
                fundamental dentro de sus funciones.
              </p>

              <p>
                La Dirección se compromete a aportar los recursos y a tomar las
                medidas necesarias para dar cumplimiento a los requisitos de la
                norma UNE-EN ISO/IEC 17020:2012, que es la base del sistema de
                calidad adoptado por el organismo de control, así como a los
                requerimientos legales y reglamentarios aplicables.
              </p>

              <p>
                La mejora continua, es la garantía de futuro. Nuestro objetivo
                es reducir los errores y las causas que los producen
                introduciendo esquemas preventivos.
              </p>

              <p>
                La Dirección se compromete a revisar periódicamente la presente
                política y a difundir su contenido entre todo el personal del
                organismo de control.
              </p>

              <p>
                La Dirección delega en la Dirección de Calidad el asegurar el
                cumplimiento de los requerimientos de la norma UNE-EN ISO/IEC
                17020:2012.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
