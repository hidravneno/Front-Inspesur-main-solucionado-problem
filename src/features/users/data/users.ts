import { faker } from '@faker-js/faker'
import { Cliente } from '../../expedientes/components/formularios/schemas/clientes/Cliente'

// Función para mapear clientes al formato de usuarios
export function mapClientesToUsers(clientes: Cliente[]) {
  // Filtrar clientes nulos o inválidos
  return clientes
    .filter((cliente) => cliente && cliente.nombre && cliente.nombre.trim() !== '')
    .map((cliente) => {
      const nombreCompleto = cliente.nombre || 'Usuario Sin Nombre'
      const nombrePartes = nombreCompleto.split(' ')
      
      return {
        id: cliente.id?.toString() || '',
        firstName: nombrePartes[0] || '',
        lastName: nombrePartes.slice(1).join(' ') || '',
        username: nombreCompleto.toLowerCase().replace(/\s+/g, '.'),
        email: cliente.contacto || '',
        phoneNumber: cliente.telefono1 || cliente.telefono2 || '',
        status: 'active', // Valor por defecto ya que no hay un campo equivalente
        role: 'cliente', // Valor por defecto ya que no hay un campo equivalente
        updatedAt: new Date(), // No tenemos fecha de actualización, usamos la actual
        // Campos adicionales que podrían ser útiles
        nifCliente: cliente.nifCliente || '',
        direccion: cliente.direccion || '',
        poblacion: cliente.poblacion || '',
        provincia: cliente.provincia || '',
        codigoPostal: cliente.codigoPostal || 0,
      }
    })
}

// Mantener los datos de ejemplo para desarrollo o fallback
export const users = Array.from({ length: 20 }, () => {
  const firstName = faker.person.firstName()
  const lastName = faker.person.lastName()
  return {
    id: faker.string.uuid(),
    firstName,
    lastName,
    username: faker.internet
      .username({ firstName, lastName })
      .toLocaleLowerCase(),
    email: faker.internet.email({ firstName }).toLocaleLowerCase(),
    phoneNumber: faker.phone.number({ style: 'international' }),
    status: faker.helpers.arrayElement([
      'active',
      'inactive',
      'invited',
      'suspended',
    ]),
    role: faker.helpers.arrayElement([
      'superadmin',
      'admin',
      'cashier',
      'manager',
    ]),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
  }
})
