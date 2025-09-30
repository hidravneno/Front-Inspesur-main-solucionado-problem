export default function CleanCache(): { success: boolean; message: string } {
  try {
    // Eliminar todos los elementos de sessionStorage
    window.sessionStorage.clear()
    return { success: true, message: 'Las cache han sido eliminada' }
  } catch (e) {
    const error = e as Error
    return {
      success: false,
      message: `Error al limpiar la cache. ${error.message}`,
    }
  }
}
