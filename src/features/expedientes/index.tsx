import { useEffect, useState } from 'react'
import * as Tooltip from '@radix-ui/react-tooltip'
import { useRouter } from "@tanstack/react-router"
import {
  deleteExpedienteById,
  getExpedienteByPages,
  versionarExpediente,
  getExpedienteById,
} from '@/data/expedientes'
import {
  AlertCircle, Eye, PencilLine, Trash, BookCopy, ClipboardCheck, Repeat2, Filter
} from 'lucide-react'
import { useFetch } from '@/hooks/useFetch'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'
import type { Expediente } from '@/features/expedientes/components/formularios/schemas/expedientes/Expediente'
import ErrorMessage from '../errors/errorMessage'

import {
  Popover,
  PopoverTrigger,
  PopoverContent
} from "@/components/ui/popover"

import { Input } from "@/components/ui/input"
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css' // si quieres estilos básicos

// ===== Función para transformar las fechas =====
const formatDate = (value?: string | number | null) => {
  if (!value) return ''
  const date = new Date(Number(value))
  return isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    })
}




interface DateRange {
  from: Date | null
  to: Date | null
}

function DateRangeFilter({ onFilter }: { onFilter: (range: DateRange | null) => void }) {
  const [range, setRange] = useState<[Date, Date] | null>(null)

  return (
    <div className="flex flex-col gap-2">
      <Calendar
	  selectRange
	  value={range ?? undefined}
	  onChange={(value) => {
	    if (!value) {
	      setRange(null)
	      onFilter(null)
	      return
	    }

	    if (Array.isArray(value) && value[0] && value[1]) {
	      const newRange = { from: value[0], to: value[1] }
	      setRange([value[0], value[1]])
	      onFilter(newRange)
	    } else {
	      setRange(null)
	      onFilter(null)
	    }
	  }}
	/>

      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setRange(null)
          onFilter(null)
        }}
      >
        Limpiar
      </Button>
    </div>
  )
}




// ===== Filtros de columna simplificados =====
function ColumnFilter({ columnKey, onFilter }: { columnKey: string, onFilter: (val: any) => void }) {
  const isDateColumn = columnKey.toLowerCase().includes("fecha")
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="ml-1">
          <Filter className="h-3 w-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-2 w-64">
        {isDateColumn
          ? <DateRangeFilter onFilter={onFilter} />
          : <TextFilter onFilter={onFilter} />}
      </PopoverContent>
    </Popover>
  )
}


function TextFilter({ onFilter }: { onFilter: (val: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <Input
      type="text"
      value={value}
      onChange={(e) => {
        setValue(e.target.value)
        onFilter(e.target.value)
      }}
      placeholder="Filtrar..."
      className="w-full"
    />
  )
}





// ===== Normalizar strings =====
const normalizeStr = (v: any) => {
  if (v === null || v === undefined) return ''
  const s = String(v).trim().toLowerCase()
  // quitar acentos
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}



// ===== Obtener resultado de inspección simplificado =====
const getResultadoInspeccionConDefectos = (expData: any) => {
  const resultadoFromInst = expData?.instalacion?.resultadoInspeccion ?? null
  const resultadoTop = expData?.resultadoInspeccion ?? null
  const resultado = resultadoFromInst ?? resultadoTop

  if (!resultado || !resultado.resultadoInspeccion) {
    return { text: "", color: "" }
  }

  const tipo = normalizeStr(resultado.resultadoInspeccion)

  if (tipo === 'favorable') {
    return { text: "Favorable", color: "text-green-600" }
  }

  if (tipo === 'desfavorable') {
    return { text: "Desfavorable", color: "text-red-600" }
  }

  return { text: "", color: "" }
}


// ===== Función para segunda inspección =====
export const handleSegundaInspeccion = async (
  id: string,
  router: ReturnType<typeof useRouter>
) => {
  try {
    const expedientePadre = await getExpedienteById(id)
    if (!expedientePadre) throw new Error("Expediente no encontrado")

    // Incrementar visitas
    const visitas = (expedientePadre.visitas ?? 0) + 1

    // Obtener partes del código: NUMERO_PROYECTO-VERSION-AE-R/L-VISITAS-AÑO
    const codigoParts = expedientePadre.codigo.split('-')
    const numeroProyecto = codigoParts[0] ?? 'NA'
    const version = codigoParts[1] ?? '0'
    const tipoAscensor = codigoParts[2] ?? 'AE'
    const subTipo = codigoParts[3] ?? 'R'
    const año = codigoParts[5] ?? new Date().getFullYear().toString() // fallback

    // Generar nuevo código con visitas incrementadas
    const nuevoCodigo = `${numeroProyecto}-${version}-${tipoAscensor}-${subTipo}-${visitas}-${año}`

    // Preparar objeto de prefill para nueva inspección
    const expedienteSegundaInspeccion = {
      ...expedientePadre,
      id: undefined,
      createdAt: undefined,
      coords: null,
      tiempo: undefined,
      visitas,
      codigo: nuevoCodigo,
      codExpOriginal: expedientePadre.codigo, // apunta al expediente actual
      estado: 'Creando',
      firmado: false,
      instalacion: {
        ...expedientePadre.instalacion,
        inspeccionAnterior: undefined, // borrar datos anteriores
      },
    }

    // Navegar a creación
    router.navigate({
      to: `/expedientes/crear/${expedientePadre.tipoAscensor}`,
      search: { prefill: JSON.stringify(expedienteSegundaInspeccion) } as any,
    })
  } catch (error) {
    console.error('Error creando segunda inspección:', error)
  }
}



// ===== Componente principal =====
export default function Expedientes() {
  const router = useRouter()
  const [forceRefetch, setForceRefetch] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 })
  const {
    data: expedientesData,
    loading, error,
  } = useFetch(getExpedienteByPages, pagination, 'expedientes', forceRefetch)

  const [isProcessing, setIsProcessing] = useState(false)
  const [expedientes, setExpedientes] = useState<Expediente[]>([])
  const [filters, setFilters] = useState<Record<string, any>>({})

  useEffect(() => {
    if (expedientesData) setExpedientes(expedientesData)
  }, [expedientesData])

  const setFilter = (key: string, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  // ===== Filtrado actualizado =====
const filteredExpedientes = expedientes.filter((exp) => {
  let ok = true

  // filtros texto
  if (filters.codigo && !exp.codigo?.toLowerCase().includes(filters.codigo.toLowerCase())) ok = false
  if (filters.estado && !exp.estado?.toLowerCase().includes(filters.estado.toLowerCase())) ok = false
  if (filters.rae && !exp.instalacion?.raeInstalacion?.toLowerCase().includes(filters.rae.toLowerCase())) ok = false
  if (filters.titular && !exp.instalacion?.ascensor?.titular?.toLowerCase().includes(filters.titular.toLowerCase())) ok = false
  if (filters.emplazamiento && !exp.instalacion?.ascensor?.emplazamiento?.toLowerCase().includes(filters.emplazamiento.toLowerCase())) ok = false
  if (filters.poblacion && !exp.instalacion?.ascensor?.poblacion?.toLowerCase().includes(filters.poblacion.toLowerCase())) ok = false
  if (filters.empresaInstaladora && !exp.instalacion?.ascensor?.empresaInstaladora?.toLowerCase().includes(filters.empresaInstaladora.toLowerCase())) ok = false
  if (filters.empresaConservadora && !exp.instalacion?.ascensor?.empresaConservadora?.toLowerCase().includes(filters.empresaConservadora.toLowerCase())) ok = false
  if (filters.resultadoInspeccion && !exp.instalacion?.resultadoInspeccion?.resultadoInspeccion?.toLowerCase().includes(filters.resultadoInspeccion.toLowerCase())) ok = false

  // filtros de fechas
  const f = exp.datosExpediente?.estadoFechasExpediente
  const fechaInspeccion = f?.fechaInspeccion ? new Date(Number(f.fechaInspeccion)) : null
  const fechaLimite = f?.fechaLimiteCorreccion ? new Date(Number(f.fechaLimiteCorreccion)) : null
  

  // Filtrar entre rango si existe
  if (filters.fechaInspeccion) {
    if (fechaInspeccion) {
      if (filters.fechaInspeccion.from && fechaInspeccion < filters.fechaInspeccion.from) ok = false
      if (filters.fechaInspeccion.to && fechaInspeccion > filters.fechaInspeccion.to) ok = false
    } else ok = false
  }

  // puedes repetir lo mismo para fechaLimiteCorreccion, fechaRenovacion y fechaProximaInspeccion
  if (filters.fechaLimiteCorreccion) {
    if (fechaLimite) {
      if (filters.fechaLimiteCorreccion.from && fechaLimite < filters.fechaLimiteCorreccion.from) ok = false
      if (filters.fechaLimiteCorreccion.to && fechaLimite > filters.fechaLimiteCorreccion.to) ok = false
    } else ok = false
  }

  return ok
})



  const handleDelete = async (id: string) => {
    try {
      setIsProcessing(true)
      await deleteExpedienteById(id)
      requestRefresh()
    } finally {
      setIsProcessing(false)
    }
  }

  const requestRefresh = () => {
    setForceRefetch(true)
    setTimeout(() => setForceRefetch(false), 100)
  }

  const handleVersionarExpediente = async (id: string) => {
    try {
      setIsProcessing(true)
      await versionarExpediente(id)
      setPagination({ page: 1, pageSize: 10 })
      requestRefresh()
    } finally {
      setIsProcessing(false)
    }
  }

  const handleLoadMore = async () => {
    setIsProcessing(true)
    try {
      const nextPage = pagination.page + 1
      const data = await getExpedienteByPages({ ...pagination, page: nextPage })
      setExpedientes((prev) => [...prev, ...(data?.expedientes || data || [])])
      setPagination((prev) => ({ ...prev, page: nextPage }))
    } finally {
      setIsProcessing(false)
    }
  }

  const hasMore = expedientes?.length >= pagination.page * pagination.pageSize || false
  if (error) return <ErrorMessage message={`Error: ${error}`} />
  const isLoading = loading || isProcessing

  return (
    <>
      {isProcessing && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm">
          <div className="pointer-events-none"><Spinner /></div>
        </div>
      )}

      <Header>
        <div className="ml-auto flex items-center gap-4">
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className="overflow-x-auto">
          <Table className="min-w-[1800px] text-sm">
            <TableHeader>
		  <TableRow>
		    <TableHead className="h-6 w-6"></TableHead>

		    <TableHead className="w-[150px]">
		      <div className="flex items-center gap-2">
			Código
			<ColumnFilter columnKey="codigo" onFilter={(val) => setFilter('codigo', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[180px]">
		      <div className="flex items-center gap-2">
			Cod. Exp. Original
			<ColumnFilter columnKey="codExpOriginal" onFilter={(val) => setFilter('codExpOriginal', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[150px]">
		      <div className="flex items-center gap-2">
			Estado
			<ColumnFilter columnKey="estado" onFilter={(val) => setFilter('estado', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[180px]">
		      <div className="flex items-center gap-2">
			Fecha Inspección
			<ColumnFilter columnKey="fechaInspeccion" onFilter={(val) => setFilter('fechaInspeccion', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[200px]">
		      <div className="flex items-center gap-2">
			Fecha Límite Corrección
			<ColumnFilter columnKey="fechaLimiteCorreccion" onFilter={(val) => setFilter('fechaLimiteCorreccion', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[200px]">
		      <div className="flex items-center gap-2">
			Fecha Renovación
			<ColumnFilter columnKey="fechaRenovacion" onFilter={(val) => setFilter('fechaRenovacion', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[220px]">
		      <div className="flex items-center gap-2">
			Fecha Próxima Inspección
			<ColumnFilter columnKey="fechaProximaInspeccion" onFilter={(val) => setFilter('fechaProximaInspeccion', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[120px]">
		      <div className="flex items-center gap-2">
			RAE
			<ColumnFilter columnKey="rae" onFilter={(val) => setFilter('rae', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[200px]">
		      <div className="flex items-center gap-2">
			Titular
			<ColumnFilter columnKey="titular" onFilter={(val) => setFilter('titular', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[220px]">
		      <div className="flex items-center gap-2">
			Emplazamiento
			<ColumnFilter columnKey="emplazamiento" onFilter={(val) => setFilter('emplazamiento', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[180px]">
		      <div className="flex items-center gap-2">
			Población
			<ColumnFilter columnKey="poblacion" onFilter={(val) => setFilter('poblacion', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[220px]">
		      <div className="flex items-center gap-2">
			Empresa Instaladora
			<ColumnFilter columnKey="empresaInstaladora" onFilter={(val) => setFilter('empresaInstaladora', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[220px]">
		      <div className="flex items-center gap-2">
			Empresa Conservadora
			<ColumnFilter columnKey="empresaConservadora" onFilter={(val) => setFilter('empresaConservadora', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="w-[220px]">
		      <div className="flex items-center gap-2">
			Resultado Inspección
			<ColumnFilter columnKey="resultadoInspeccion" onFilter={(val) => setFilter('resultadoInspeccion', val)} />
		      </div>
		    </TableHead>

		    <TableHead className="sticky right-0 bg-white z-20 w-[260px] text-center shadow-md">
		      Acciones
		    </TableHead>
		  </TableRow>
		</TableHeader>



            <TableBody>
  {filteredExpedientes.map((expData: Expediente) => {
    console.log("EXP DEBUG:", expData) // 👈 Aquí loguea cada expediente
    return (
      <TableRow key={expData.id}>
        {/* Botón eliminar */}
        <TableCell>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Eliminar expediente</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="sm:max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  Confirmar eliminación
                </AlertDialogTitle>
                <AlertDialogDescription className="pt-2">
                  ¿Estás seguro de que deseas eliminar este expediente?
                  <span className="mt-2 block font-medium">
                    Esta acción no se puede deshacer. Esto eliminará permanentemente el expediente del servidor.
                  </span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2 sm:justify-start">
                <AlertDialogCancel className="mt-0">Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => handleDelete(expData.id)}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TableCell>

        {/* Datos principales */}
        <TableCell>{expData.codigo ?? ''}</TableCell>
        <TableCell>{expData.codExpOriginal ?? ''}</TableCell>
        <TableCell>{expData.estado ?? ''}</TableCell>

        {/* Fechas */}
        <TableCell>{formatDate(expData.datosExpediente?.estadoFechasExpediente?.fechaInspeccion)}</TableCell>
        <TableCell>{formatDate(expData.datosExpediente?.estadoFechasExpediente?.fechaLimiteCorreccion)}</TableCell>
        <TableCell>{formatDate(expData.datosExpediente?.estadoFechasExpediente?.fechaRenovacion)}</TableCell>
        <TableCell>{formatDate(expData.datosExpediente?.estadoFechasExpediente?.fechaProximaInspeccion)}</TableCell>

        {/* Datos de instalación */}
        <TableCell>{expData.instalacion?.raeInstalacion ?? ''}</TableCell>
        <TableCell>{expData.instalacion?.ascensor?.titular ?? ''}</TableCell>
        <TableCell>{expData.instalacion?.ascensor?.emplazamiento ?? ''}</TableCell>
        <TableCell>{expData.instalacion?.ascensor?.poblacion ?? ''}</TableCell>
        <TableCell>{expData.instalacion?.ascensor?.empresaInstaladora ?? ''}</TableCell>
        <TableCell>{expData.instalacion?.ascensor?.empresaConservadora ?? ''}</TableCell>
        <TableCell>
          {(() => {
            const { text, color } = getResultadoInspeccionConDefectos(expData)
            return <span className={`font-medium ${color}`}>{text}</span>
          })()}
        </TableCell>

        {/* Acciones */}
        <TableCell className="sticky right-0 bg-white z-10 w-[260px]">
          <div className="flex justify-center gap-3">
            {/* Ver expediente */}
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <a
                  href={`/expedientes/vista?id=${expData.id}`}
                  className="h-fit w-fit items-center rounded-sm p-2 text-purple-500 hover:bg-slate-200"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                </a>
              </Tooltip.Trigger>
              <Tooltip.Content side="top" align="center" className="z-50 rounded bg-black px-2 py-1 text-xs text-white shadow-lg">
                Ver expediente
              </Tooltip.Content>
            </Tooltip.Root>

            {/* Versionar */}
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <Button
                  variant="ghost"
                  className="h-fit w-fit items-center rounded-sm p-2 text-green-500 hover:bg-slate-200"
                  onClick={() => handleVersionarExpediente(expData.id)}
                >
                  <BookCopy className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Tooltip.Trigger>
              <Tooltip.Content side="top" align="center" className="z-50 rounded bg-black px-2 py-1 text-xs text-white shadow-lg">
                Versionar expediente
              </Tooltip.Content>
            </Tooltip.Root>

            {/* Segunda inspección */}
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <Button
                  variant="ghost"
                  className="h-fit w-fit items-center rounded-sm p-2 text-pink-500 hover:bg-slate-200"
                  onClick={() => handleSegundaInspeccion(expData.id, router)}
                >
                  <Repeat2 className="h-4 w-4 rotate-180" aria-hidden="true" />
                </Button>
              </Tooltip.Trigger>
              <Tooltip.Content side="top" align="center" className="z-50 rounded bg-black px-2 py-1 text-xs text-white shadow-lg">
                Segunda inspección
              </Tooltip.Content>
            </Tooltip.Root>

            {/* Firmar */}
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                {expData.firmado ? (
                  <a
                    href={`/expedientes/firmar?id=${expData.id}`}
                    className="h-fit w-fit items-center rounded-sm p-2 text-red-500 hover:bg-slate-200"
                  >
                    <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href={`/expedientes/firmar?id=${expData.id}`}
                    className="h-fit w-fit items-center rounded-sm p-2 text-red-500 hover:bg-slate-200"
                  >
                    <PencilLine className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </Tooltip.Trigger>
              <Tooltip.Content side="top" align="center" className="z-50 rounded bg-black px-2 py-1 text-xs text-white shadow-lg">
                {expData.firmado ? 'Expediente ya firmado' : 'Firmar expediente'}
              </Tooltip.Content>
            </Tooltip.Root>
          </div>
        </TableCell>
      </TableRow>
    )
  })}
</TableBody>

          </Table>
        </div>

        {hasMore && (
          <div className="mt-4 flex justify-center">
            {isLoading ? (
              <Spinner />
            ) : (
              <Button
                onClick={handleLoadMore}
                disabled={isLoading}
                className="mt-4 min-w-[200px]"
              >
                Cargar más
              </Button>
            )}
          </div>
        )}
      </Main>
    </>
  )
}

