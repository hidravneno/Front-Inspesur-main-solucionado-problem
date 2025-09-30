export interface ResultadoMedidaRealizada {
  label: string
  value: string
  unit: string
}

export const resultadoMedidasRealizadasAscensoresRapidos: ResultadoMedidaRealizada[] =
  [
    {
      label: 'Velocidad ascensor',
      value: 'resultadosMedidasRealizadas.velocidadAscensor',
      unit: 'm/s',
    },
    {
      label: 'Velocidad disparo limitador de cabina (en bajada)',
      value:
        'resultadosMedidasRealizadas.velocidadDisparoLimitadorCabinaBajada',
      unit: 'm/s',
    },
    {
      label: 'Velocidad disparo limitador de cabina (en subida)',
      value:
        'resultadosMedidasRealizadas.velocidadDisparoLimitadorCabinaSubida',
      unit: 'm/s',
    },
    {
      label: 'Velocidad disparo limitador contrapeso',
      value: 'resultadosMedidasRealizadas.velocidadDisparoLimitadorContrapeso',
      unit: 'm/s',
    },
    {
      label:
        'Sensibilidad nominal / Tiempo disparo interruptor diferencial fuerza',
      value:
        'resultadosMedidasRealizadas.sensibilidadNominalTiempoDisparoInterruptorDiferencialFuerza',
      unit: 'mA / ms',
    },
    {
      label:
        'Sensibilidad nominal / Tiempo disparo interruptor diferencial alumbrado',
      value:
        'resultadosMedidasRealizadas.sensibilidadNominalTiempoDisparoInterruptorDiferencialAlumbrado',
      unit: 'mA / ms',
    },
    {
      label: 'Medida de la resistencia de tierra (como impedancia de bucle)',
      value: 'resultadosMedidasRealizadas.medidaResistenciaTierra',
      unit: 'Ohm',
    },
    {
      label: 'Iluminación en cuarto de máquinas/poleas',
      value: 'resultadosMedidasRealizadas.iluminacionCuartoMaquinasPoleas',
      unit: 'lux',
    },
    {
      label: 'Diámetro cables de tracción',
      value: 'resultadosMedidasRealizadas.diametroCablesTraccion',
      unit: 'mm',
    },
    {
      label: 'Diámetro cable del limitador',
      value: 'resultadosMedidasRealizadas.diametroCableLimitador',
      unit: 'mm',
    },
    {
      label: 'Diámetro nominal polea limitador',
      value: 'resultadosMedidasRealizadas.diametroNominalPoleaLimitador',
      unit: 'mm',
    },
    {
      label: 'Distancia desnivel en cuarto de máquinas/poleas sin protección',
      value:
        'resultadosMedidasRealizadas.distanciaDesnivelCuartoMaquinasPoleasSinProteccion',
      unit: 'm',
    },
    {
      label:
        'Superficie de trabajo delante cuadro eléctrico de maniobra (profundidad x anchura)',
      value:
        'resultadosMedidasRealizadas.superficieTrabajoDelanteCuadroElectrico',
      unit: 'm',
    },
    {
      label: 'Superficie de trabajo alrededor de la máquina',
      value: 'resultadosMedidasRealizadas.superficieTrabajoAlrededorMaquina',
      unit: 'm',
    },
    {
      label:
        'Dimensiones puerta acceso cuarto de máquinas/poleas (alto x ancho)',
      value:
        'resultadosMedidasRealizadas.dimensionesPuertaAccesoCuartoMaquinasPoleas',
      unit: 'C.M: _x m C.P: x m',
    },
    {
      label: 'Altura del cerramiento en huecos parcialmente cerrados',
      value:
        'resultadosMedidasRealizadas.alturaCerramientoHuecosParcialmenteCerrados',
      unit: 'm',
    },
    {
      label: 'Iluminación en hueco del ascensor',
      value: 'resultadosMedidasRealizadas.iluminacionHuecoAscensor',
      unit: 'lux',
    },
    {
      label: 'Distancia entre cabina y contrapeso',
      value: 'resultadosMedidasRealizadas.distanciaCabinaContrapeso',
      unit: 'cm',
    },
    {
      label: 'Distancia a partes móviles en huecos compartidos',
      value:
        'resultadosMedidasRealizadas.distanciaPartesMovilesHuecosCompartidos',
      unit: 'cm',
    },
    {
      label:
        'Recorrido libre seguridad superior (distancia cabina-techo del hueco)',
      value: 'resultadosMedidasRealizadas.recorridoLibreSeguridadSuperior',
      unit: 'm',
    },
    {
      label: 'Altura barandilla techo cabina',
      value: 'resultadosMedidasRealizadas.alturaBarandillaTechoCabina',
      unit: 'm',
    },
    {
      label: 'Distancia borde techo cabina y pared del hueco',
      value: 'resultadosMedidasRealizadas.distanciaBordeTechoCabinaParedHueco',
      unit: 'cm',
    },
    {
      label: 'Distancia entre frente de puerta de cabina y hueco',
      value: 'resultadosMedidasRealizadas.distanciaFrentePuertaCabinaHueco',
      unit: 'cm',
    },
    {
      label:
        'Distancias zona desenclavamiento cerraduras de puertas (superior/inferior nivel piso)',
      value:
        'resultadosMedidasRealizadas.distanciasZonaDesenclavamientoCerradurasPuertas',
      unit: '___/___cm',
    },
    {
      label:
        'Recorrido libre de seguridad inferior (distancia foso-parte baja cabina)',
      value: 'resultadosMedidasRealizadas.recorridoLibreSeguridadInferior',
      unit: 'm',
    },
    {
      label: 'Altura pantalla protección de contrapeso en foso',
      value:
        'resultadosMedidasRealizadas.alturaPantallaProteccionContrapesoFoso',
      unit: 'm',
    },
    {
      label: 'Distancia entre contrapeso y amortiguador (ascensores s/RAE)',
      value: 'resultadosMedidasRealizadas.distanciaContrapesoAmortiguador',
      unit: 'cm',
    },
    {
      label: 'Longitud del faldón',
      value: 'resultadosMedidasRealizadas.longitudFaldon',
      unit: 'cm',
    },
    {
      label: 'Iluminación en cabina ascensor',
      value: 'resultadosMedidasRealizadas.iluminacionCabinaAscensor',
      unit: 'lux',
    },
    {
      label: 'Fuerza de cierre puertas (< 150 N)',
      value: 'resultadosMedidasRealizadas.fuerzaCierrePuertas',
      unit: 'N',
    },
    {
      label:
        'Distancias entre pisaderas accesos de piso y cabina (P.baja/P.media/P.sup.)',
      value: 'resultadosMedidasRealizadas.distanciasPisaderasAccesosPisoCabina',
      unit: '___/___/___mm',
    },
    {
      label: 'Precisión de parada',
      value: 'resultadosMedidasRealizadas.precisionParada',
      unit: 'mm',
    },
    {
      label: 'Iluminación en rellano',
      value: 'resultadosMedidasRealizadas.iluminacionRellano',
      unit: 'lux',
    },
  ]

export const resultadoMedidasRealizadasAscensoresLentos: ResultadoMedidaRealizada[] =
  [
    {
      label: 'Velocidad ascensor',
      value: 'resultadosMedidasRealizadasAscensores.velocidadAscensor',
      unit: 'm/s',
    },
    {
      label: 'Velocidad disparo limitador de cabina (en bajada)',
      value:
        'resultadosMedidasRealizadasAscensores.velocidadDisparoLimitadorCabinaBajada',
      unit: 'm/s',
    },
    {
      label: 'Velocidad disparo limitador de cabina (en subida)',
      value:
        'resultadosMedidasRealizadasAscensores.velocidadDisparoLimitadorCabinaSubida',
      unit: 'm/s',
    },
    {
      label: 'Velocidad disparo limitador contrapeso',
      value:
        'resultadosMedidasRealizadasAscensores.velocidadDisparoLimitadorContrapeso',
      unit: 'm/s',
    },
    {
      label:
        'Sensibilidad nominal / Tiempo disparo interruptor diferencial fuerza',
      value:
        'resultadosMedidasRealizadasAscensores.sensibilidadNominalTiempoDisparoInterruptorDiferencialFuerza',
      unit: 'mA / ms',
    },
    {
      label:
        'Sensibilidad nominal / Tiempo disparo interruptor diferencial alumbrado',
      value:
        'resultadosMedidasRealizadasAscensores.sensibilidadNominalTiempoDisparoInterruptorDiferencialAlumbrado',
      unit: 'mA / ms',
    },
    {
      label: 'Medida de la resistencia de tierra (como impedancia de bucle)',
      value: 'resultadosMedidasRealizadasAscensores.medidaResistenciaTierra',
      unit: 'Ohm',
    },
    {
      label: 'Iluminación en cuarto de máquinas/poleas',
      value:
        'resultadosMedidasRealizadasAscensores.iluminacionCuartoMaquinasPoleas',
      unit: 'lux',
    },
    {
      label: 'Diámetro cables de tracción',
      value: 'resultadosMedidasRealizadasAscensores.diametroCablesTraccion',
      unit: 'mm',
    },
    {
      label: 'Diámetro cable del limitador',
      value: 'resultadosMedidasRealizadasAscensores.diametroCableLimitador',
      unit: 'mm',
    },
    {
      label: 'Diámetro nominal polea limitador',
      value:
        'resultadosMedidasRealizadasAscensores.diametroNominalPoleaLimitador',
      unit: 'mm',
    },
    {
      label: 'Distancia desnivel en cuarto de máquinas/poleas sin protección',
      value:
        'resultadosMedidasRealizadasAscensores.distanciaDesnivelCuartoMaquinasPoleasSinProteccion',
      unit: 'm',
    },
    {
      label:
        'Superficie de trabajo delante cuadro eléctrico de maniobra (profundidad x anchura)',
      value:
        'resultadosMedidasRealizadasAscensores.superficieTrabajoDelanteCuadroElectrico',
      unit: 'm',
    },
    {
      label: 'Superficie de trabajo alrededor de la máquina',
      value:
        'resultadosMedidasRealizadasAscensores.superficieTrabajoAlrededorMaquina',
      unit: 'm',
    },
    {
      label:
        'Dimensiones puerta acceso cuarto de máquinas/poleas (alto x ancho)',
      value:
        'resultadosMedidasRealizadasAscensores.dimensionesPuertaAccesoCuartoMaquinasPoleas',
      unit: 'C.M: _x m C.P: x m',
    },
    {
      label: 'Altura del cerramiento en huecos parcialmente cerrados',
      value:
        'resultadosMedidasRealizadasAscensores.alturaCerramientoHuecosParcialmenteCerrados',
      unit: 'm',
    },
    {
      label: 'Altura del cerramiento en huecos cerrados',
      value:
        'resultadosMedidasRealizadasAscensores.alturaCerramientoHuecosCerrados',
      unit: 'm',
    },
    {
      label: 'Iluminación en hueco del ascensor',
      value: 'resultadosMedidasRealizadasAscensores.iluminacionHuecoAscensor',
      unit: 'lux',
    },
    {
      label:
        'Recorrido libre seguridad superior (distancia cabina-techo del hueco)',
      value:
        'resultadosMedidasRealizadasAscensores.recorridoLibreSeguridadSuperior',
      unit: 'm',
    },
    {
      label: 'Distancia entre frente de puerta de cabina y hueco',
      value:
        'resultadosMedidasRealizadasAscensores.distanciaFrentePuertaCabinaHueco',
      unit: 'cm',
    },
    {
      label:
        'Distancias zona desenclavamiento cerraduras de puertas (superior/inferior nivel piso)',
      value:
        'resultadosMedidasRealizadasAscensores.distanciasZonaDesenclavamientoCerradurasPuertas',
      unit: '___/___cm',
    },
    {
      label: 'Altura libre de seguridad foso-cabina',
      value:
        'resultadosMedidasRealizadasAscensores.alturaLibreSeguridadFosoCabina',
      unit: 'm',
    },
    {
      label: 'Longitud del faldón',
      value: 'resultadosMedidasRealizadasAscensores.longitudFaldon',
      unit: 'cm',
    },
    {
      label: 'Iluminación en cabina ascensor',
      value: 'resultadosMedidasRealizadasAscensores.iluminacionCabinaAscensor',
      unit: 'lux',
    },
    {
      label:
        'Distancias entre pisaderas accesos de piso y cabina (P.baja/P.media/P.sup.)',
      value:
        'resultadosMedidasRealizadasAscensores.distanciasPisaderasAccesosPisoCabina',
      unit: '___/___/___mm',
    },
    {
      label: 'Precisión de parada',
      value: 'resultadosMedidasRealizadasAscensores.precisionParada',
      unit: 'mm',
    },
    {
      label: 'Iluminación en rellano',
      value: 'resultadosMedidasRealizadasAscensores.iluminacionRellano',
      unit: 'lux',
    },
  ]
