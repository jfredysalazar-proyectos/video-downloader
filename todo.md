# Video Downloader Platform - TODO

## Características Principales

- [x] Sistema de validación de URLs para detectar plataforma (TikTok/YouTube/Facebook)
- [x] Integración con yt-dlp para descarga sin marca de agua
- [x] Endpoint backend para procesar URLs y extraer videos
- [x] Descarga de videos en formato MP4 con máxima resolución
- [x] Indicador de progreso visual durante extracción/descarga
- [x] Manejo de errores con mensajes claros y específicos
- [x] Interfaz de usuario minimalista y elegante (inspirada en Snaptik)
- [x] Campo de entrada para URLs con validación en tiempo real
- [x] Diseño responsive para móviles y escritorio
- [x] Historial de descargas para usuarios autenticados
- [x] Esquema de base de datos para almacenar historial
- [x] Tests unitarios con Vitest para endpoints críticos

## Diseño y UX

- [x] Paleta de colores moderna y minimalista
- [x] Tipografía limpia y legible
- [x] Animaciones suaves para transiciones
- [x] Estados de carga con spinners/skeletons
- [x] Feedback visual para acciones del usuario
- [x] Diseño mobile-first con breakpoints apropiados

## Integración Técnica

- [x] Investigar APIs disponibles para TikTok
- [x] Investigar APIs disponibles para YouTube
- [x] Investigar APIs disponibles para Facebook
- [x] Configurar manejo de errores de API
- [x] Implementación con yt-dlp (solución open source)
- [x] Optimizar rendimiento de descarga


## Bugs Reportados

- [x] yt-dlp no disponible en servidor de producción - Error: /bin/sh: 1: yt-dlp: not found
- [x] Implementar solución alternativa que funcione en producción
- [x] Migrado a @distube/ytdl-core para YouTube (funciona en producción)
- [ ] TikTok y Facebook temporalmente deshabilitados (requieren APIs adicionales)

- [x] YouTube bloqueando solicitudes - Error: "Sign in to confirm you're not a bot"
- [x] Migrado a yt-dlp-wrap que descarga binario yt-dlp automáticamente
- [x] Solución implementada usando wrapper de Node.js


## Nuevas Características Solicitadas

### Cola de Descargas
- [x] Esquema de base de datos para cola de descargas (tabla download_queue)
- [x] Estados de cola: pending, processing, completed, failed
- [x] Endpoint para agregar video a la cola
- [x] Endpoint para obtener estado de la cola del usuario
- [x] Endpoint para eliminar item de la cola
- [x] Procesamiento automático de la cola
- [x] UI para mostrar cola de descargas con progreso
- [x] Auto-procesamiento de items pendientes

### API de TikTok
- [x] Investigar APIs disponibles para TikTok (Apify seleccionado)
- [x] Integrar API de Apify Fast TikTok Downloader
- [x] Implementar extracción de videos de TikTok sin marca de agua
- [x] Actualizar frontend para habilitar TikTok
- [ ] Configurar APIFY_API_TOKEN en variables de entorno (requiere usuario)


## Selector de Calidad y Audio MP3

### Selector de Calidad
- [x] Actualizar esquema para incluir formato de descarga (video/audio)
- [x] Modificar endpoint para obtener formatos disponibles
- [x] Agregar selector de calidad en UI (360p, 720p, 1080p, 4K, etc.)
- [x] Permitir al usuario elegir calidad antes de agregar a cola
- [x] Guardar preferencia de calidad en cola

### Descarga de Audio MP3
- [x] Implementar extracción de audio con yt-dlp
- [x] Agregar opción "Solo Audio (MP3)" en UI
- [x] Selector de bitrate para audio (128kbps, 192kbps, 320kbps)
- [x] Funcionalidad de descarga de audio implementada
- [x] Actualizar UI para mostrar tipo de descarga (video/audio)

## Bug Crítico Reportado

- [x] yt-dlp-wrap no funciona en producción - Error: spawn yt-dlp ENOENT
- [x] Implementar solución alternativa sin dependencias de binarios
- [x] Migrado a YouTube Media Downloader API (RapidAPI)
- [x] RAPIDAPI_KEY configurada y validada correctamente
- [x] Funcionalidad de selector de calidad y audio MP3 mantenida


## Habilitar TikTok y Facebook con Apify

- [x] Solicitar APIFY_API_TOKEN del usuario
- [x] Validar APIFY_API_TOKEN con test
- [x] Actualizar tiktokApi.ts para usar Apify correctamente
- [x] Crear módulo facebookApi.ts para Facebook
- [x] Actualizar routers.ts para soportar TikTok y Facebook
- [x] Frontend ya soporta TikTok y Facebook
- [x] Integración completa con Apify API


## Bug Reportado - Error 400 en YouTube

- [x] Error 400 al intentar obtener URL de descarga de YouTube
- [x] Investigar parámetros correctos de RapidAPI YouTube Media Downloader
- [x] Corregir implementación en ytdlp.ts (cambiar audios: 'none' a 'false')
- [x] Parámetros corregidos y servidor reiniciado


## Previsualización Antes de Descargar

- [x] Actualizar endpoint getFormats para incluir miniatura y metadata
- [x] Agregar información de tamaño estimado de archivo por formato
- [x] Actualizar FormatSelectorDialog para mostrar miniatura del video
- [x] Mostrar título completo, duración y autor en el diálogo
- [x] Diseño visual atractivo con imagen destacada
- [x] Indicador de tamaño de archivo para cada calidad


## Bugs Reportados - YouTube sin Audio y TikTok 404

### YouTube sin Audio
- [x] Videos de YouTube se descargan sin audio
- [x] Investigar por qué RapidAPI devuelve videos sin audio
- [x] Corregir parámetros: cambiar audios: "false" a "auto"
- [x] Priorizar formatos con hasAudio=true

### TikTok Error 404
- [x] Error 404 al intentar descargar de TikTok
- [x] Investigar actor de Apify correcto para TikTok
- [x] Actualizar tiktokApi.ts: usar clockworks/tiktok-scraper (no free-tiktok-scraper)


## Bug Persistente - TikTok 404

- [x] Error 404 persiste al intentar descargar de TikTok con Apify
- [x] Migrado a RapidAPI TikTok Video Downloader API (elisbushaj2)
- [x] Usa el mismo RAPIDAPI_KEY que YouTube
- [x] Endpoint simple y confiable (Score 9.9/10, 100% uptime)


## Bug Reportado - TikTok Error 400

- [x] Error 400 al intentar descargar de TikTok después de suscribirse
- [x] APIs de RapidAPI para TikTok no responden o timeout
- [x] Probado librería @tobyg74/tiktok-api-dl - también timeout
- [x] TikTok bloquea activamente todos los scrapers
- [x] **SOLUCIÓN**: TikTok deshabilitado temporalmente
- [x] YouTube y Facebook completamente funcionales


## Bug Reportado - Facebook Error 404

- [x] Error 404 al intentar descargar de Facebook
- [x] Investigar implementación actual de facebookApi.ts (usaba Apify que no funciona)
- [x] Buscar API alternativa de Facebook en RapidAPI
- [x] Migrado a RapidAPI Facebook Story Saver and Video Downloader (bravedownz)
- [x] Usa el mismo RAPIDAPI_KEY que YouTube


## Bug Reportado - Facebook "Failed to fetch"

- [ ] Error "Failed to fetch Facebook video" después de suscribirse
- [ ] Probar API directamente para ver estructura de respuesta
- [ ] Corregir parsing de datos en facebookApi.ts


## Nueva Estrategia - Investigar Snaptik.cx

- [ ] Investigar cómo funciona Snaptik.cx (https://snaptik.cx/es/)
- [ ] Analizar llamadas de red del sitio para descubrir API
- [ ] Implementar solución basada en hallazgos de Snaptik
- [ ] Deshabilitar Facebook temporalmente (también tiene problemas de timeout)


## Implementar Endpoint de Snaptik para TikTok

- [x] Instalar dependencias necesarias (cheerio + form-data para parsing HTML)
- [x] Reescribir tiktokApi.ts para usar endpoint de Snaptik (snaptik.app)
- [x] Implementar lógica de obtención de token
- [x] Implementar descarga de video sin marca de agua
- [x] Habilitar TikTok en el frontend
- [ ] Probar con videos reales de TikTok


## Bug Reportado - TikTok "No download link found"

- [ ] Error: "No download link found in response" al intentar descargar de TikTok
- [ ] Probar endpoint de Snaptik directamente para ver estructura HTML real
- [ ] Ajustar selectores CSS en tiktokApi.ts para parsear correctamente
- [ ] Verificar que el endpoint y formato de solicitud sean correctos


## Investigar SaveFrom.net para TikTok

- [ ] Investigar cómo funciona SaveFrom.net (https://es.savefrom.net/163YX/download-from-tiktok)
- [ ] Analizar llamadas de red para descubrir API o endpoint
- [ ] Implementar solución basada en hallazgos de SaveFrom.net
- [ ] Probar con videos reales de TikTok


## Investigar SaveTT.cc para TikTok

- [ ] Investigar cómo funciona SaveTT.cc (https://savett.cc/es1/)
- [ ] Analizar llamadas de red para descubrir API o endpoint
- [ ] Implementar solución basada en hallazgos de SaveTT.cc
- [ ] Probar con videos reales de TikTok


## Implementar scraping con Puppeteer para SaveTT.cc

- [x] Instalar puppeteer y puppeteer-core (descartado - bloqueado por anti-bot)
- [x] Crear servicio tiktokScraper.ts con Puppeteer (descartado)
- [x] Implementar función para automatizar SaveTT.cc (descartado)
- [x] Integrar con router tRPC (usamos TikTok API23 en su lugar)
- [x] Probar con videos reales de TikTok
- [x] Habilitar TikTok en frontend
- [x] Actualizar tests


## Implementar TikTok API23 de RapidAPI

- [x] Reescribir tiktokApi.ts para usar TikTok API23
- [x] Implementar endpoint de descarga de video
- [x] Probar con videos reales de TikTok
- [x] Actualizar tests para TikTok API23
- [x] Verificar que funciona correctamente
- [x] Marcar como completado en todo.md


## Bug Reportado - TikTok "No download link found"

- [x] Error al descargar videos de TikTok con URLs acortadas (vt.tiktok.com)
- [x] Probar URL con test para ver respuesta de la API
- [x] Analizar estructura de respuesta y corregir parsing
- [x] Implementar manejo de URLs acortadas
- [x] Verificar corrección con videos reales


## Bug Persistente - TikTok "No download link found" en producción

- [x] Error persiste en producción a pesar de que tests pasan localmente
- [x] Revisar logs del servidor para ver respuesta real
- [x] Identificar diferencia entre test y producción (archivo duplicado)
- [x] Implementar corrección verificada (eliminado archivo antiguo)


## Implementar Facebook con Instagram Downloader API

- [x] Investigar Instagram Downloader API de RapidAPI
- [x] Verificar soporte para URLs de Facebook
- [x] Reescribir facebookApi.ts para usar nueva API
- [x] Crear tests para verificar funcionamiento
- [x] Habilitar Facebook en frontend
- [x] Crear checkpoint con Facebook funcional


## Bug Reportado - YouTube Audio no aparece en selector

- [x] Investigar por qué no aparece opción de audio en selector de formatos
- [x] Revisar código de FormatSelectorDialog
- [x] Revisar código de getFormats en routers.ts
- [x] Corregir el problema (formatId duplicados)
- [x] Probar con video real de YouTube
- [x] Verificar que aparece la opción de audio


## Bug - Error 403 al descargar audio de YouTube

- [x] Revisar código de procesamiento de audio en routers.ts
- [x] Verificar cómo se obtiene la URL de descarga de audio
- [x] Corregir el problema (getAudioDownloadUrl ignoraba formatId)
- [x] Probar descarga de audio nuevamente
