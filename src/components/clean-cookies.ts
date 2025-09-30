export default function CleanCookies(): { success: boolean; message: string } {
  const cookiesToClean = ['user_data', 'session_token']

  try {
    cookiesToClean.forEach((cookieName) => {
      // Establece la fecha de expiración en el pasado para eliminar la cookie
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
    })
    return { success: true, message: 'Las cookies han sido eliminadas' }
  } catch (e) {
    const error = e as Error
    return {
      success: false,
      message: `Error al limpiar las cookies. ${error.message}`,
    }
  }
}
