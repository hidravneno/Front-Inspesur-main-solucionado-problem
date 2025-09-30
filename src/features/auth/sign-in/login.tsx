import { UserAuthForm } from './components/user-auth-form'

export default function Login() {
  return (
    <div className='container relative grid h-svh flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='relative hidden h-full flex-col bg-muted p-10 text-white dark:border-r lg:flex'>
        <div className='absolute inset-0 bg-zinc-900' />

        <div className='absolute inset-0 z-0'>
          <img
            src='/images/hero.webp'
            alt='Ascensor moderno'
            className='h-full w-full object-cover brightness-[0.4]'
          />
        </div>
        <div className='container relative z-10 py-24 md:py-32 lg:py-40'>
          <div className='grid items-center gap-6 lg:grid-cols-1'>
            <div className='space-y-6 text-center lg:text-left'>
              <div className='inline-block rounded-lg bg-sage-100 px-3 py-1 text-sm text-sage-800'>
                Inspecciones de Ascensores
              </div>
              <h1 className='text-3xl font-bold tracking-tighter text-white sm:text-4xl md:text-5xl lg:text-6xl'>
                Elevamos la seguridad de tus ascensores
              </h1>
              <p className='mx-auto max-w-[600px] text-gray-200 md:text-xl lg:mx-0'>
                Somos especialistas en inspección y certificación de ascensores,
                garantizando el cumplimiento normativo y la seguridad de tus
                instalaciones.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className='lg:p-8'>
        <div className='mx-auto flex w-full flex-col justify-center space-y-2 sm:w-[350px]'>
          <div className='flex flex-col space-y-2 text-left'>
            <h1 className='text-2xl font-semibold tracking-tight'>Login</h1>
            <p className='text-sm text-muted-foreground'>
              Ingresa tu correo electrónico y contraseña <br />
              para iniciar sesión en tu cuenta
            </p>
          </div>
          <UserAuthForm />
        </div>
      </div>
    </div>
  )
}
