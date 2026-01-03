# Investigación de APIs para Descarga de Videos

## APIs Encontradas

### 1. RapidAPI - Social Media Video Downloader
**URL**: https://rapidapi.com/emmanueldavidyou/api/social-media-video-downloader

**Características**:
- API comprehensiva para extraer detalles de videos, metadatos, transcripciones y enlaces de descarga
- Soporta YouTube, Instagram, Facebook y TikTok
- Incluye soporte para proxy, renderizado de video, caching
- Control de acceso basado en suscripción

**Endpoints Relevantes**:

**TikTok**:
- `GET /tiktok/v3/post/details` - Obtener detalles de un post de TikTok
- `GET /tiktok/v3/user/details` - Obtener detalles de usuario

**YouTube**:
- `GET /youtube/v3/video/details` - Obtener detalles del video (incluye enlaces de descarga)
- `GET /youtube/v3/search` - Buscar videos

**Facebook**:
- `GET /facebook/v3/post/details` - Obtener detalles de un post de Facebook
- `GET /facebook/v3/profile/reels` - Obtener reels de perfil

**Planes de Precios**:
- BASIC: $0.00/mes (limitado)
- PRO: $8.40/mes
- ULTRA: $35.50/mes
- MEGA: $106.00/mes

### 2. Manus Data API - YouTube
**Disponible internamente en el proyecto**

**Endpoints**:
- `Youtube/get_channel_videos` - Obtener videos de un canal
- `Youtube/search` - Buscar videos en YouTube

**Limitaciones**:
- Solo cubre YouTube
- No proporciona enlaces directos de descarga
- Enfocado en metadatos y búsqueda

## Alternativas Investigadas

### Servicios Web Gratuitos
- **ssstik.io** - Descarga de TikTok sin marca de agua
- **downr.org** - Descarga de múltiples plataformas
- **fdown.net** - Descarga de Facebook
- **VidsSave** - Descarga de múltiples plataformas

**Nota**: Estos servicios no ofrecen APIs públicas, funcionan mediante scraping web.

## Recomendación de Implementación

### Opción 1: RapidAPI Social Media Video Downloader (RECOMENDADA)
**Ventajas**:
- API unificada para todas las plataformas requeridas
- Documentación completa
- Endpoints específicos para cada plataforma
- Mantenimiento y actualizaciones del proveedor

**Desventajas**:
- Requiere suscripción de pago para uso productivo
- Dependencia de servicio externo
- Límites de rate limiting según plan

### Opción 2: Implementación Propia con yt-dlp
**Ventajas**:
- Gratuito y open source
- Soporta múltiples plataformas
- Sin límites de rate limiting propios

**Desventajas**:
- Requiere mantenimiento constante
- Puede romperse con cambios en las plataformas
- Necesita servidor con capacidad de procesamiento

### Opción 3: Híbrida
- Usar Manus Data API para búsqueda de YouTube
- Usar RapidAPI para extracción de enlaces de descarga
- Implementar yt-dlp como fallback

## Decisión Final

Para este proyecto, utilizaremos **RapidAPI Social Media Video Downloader** porque:
1. Proporciona una solución completa y mantenida
2. Soporta todas las plataformas requeridas (TikTok, YouTube, Facebook)
3. Incluye características avanzadas (sin marca de agua, múltiples resoluciones)
4. Tiene plan gratuito para desarrollo y pruebas
5. Documentación clara y ejemplos de código

## Próximos Pasos

1. Registrar cuenta en RapidAPI
2. Suscribirse a la API Social Media Video Downloader
3. Obtener API key
4. Implementar endpoints en el backend
5. Crear funciones helper para cada plataforma
6. Implementar manejo de errores y rate limiting


## 3. yt-dlp (Open Source)
**URL**: https://github.com/yt-dlp/yt-dlp

**Características**:
- Herramienta de línea de comandos para descargar audio/video
- Fork mejorado de youtube-dl
- Soporta miles de sitios web incluyendo TikTok, YouTube, Facebook
- Código abierto bajo licencia Unlicense
- Actualizaciones frecuentes (140k estrellas en GitHub)
- Extracción de video sin marca de agua
- Selección de calidad y formato
- Binarios standalone disponibles para todas las plataformas

**Plataformas Soportadas**:
- YouTube (incluye Shorts)
- TikTok (sin marca de agua)
- Facebook (videos y reels)
- Instagram
- Twitter/X
- Y miles de sitios más

**Integración con Node.js**:
- Se puede ejecutar como proceso hijo desde Node.js
- Paquetes npm disponibles: `yt-dlp-wrap`, `@distube/yt-dlp`
- Salida en formato JSON para fácil parsing
- Control completo sobre opciones de descarga

**Ventajas**:
- Completamente gratuito
- Sin límites de rate limiting
- Muy activo y mantenido (commits diarios)
- Extracción confiable de metadatos
- Soporte para múltiples formatos y resoluciones
- No requiere API keys

**Desventajas**:
- Requiere instalación del binario en el servidor
- Puede ser bloqueado por algunas plataformas
- Necesita actualizaciones frecuentes
- Procesamiento más lento que APIs dedicadas
- Mayor uso de recursos del servidor

## Decisión Final Actualizada

Después de investigar yt-dlp, la mejor estrategia es usar **yt-dlp como solución principal**:

### Por qué yt-dlp es mejor opción:

1. **Gratuito y sin límites**: No requiere suscripción ni API keys
2. **Altamente confiable**: 140k estrellas, mantenimiento activo diario
3. **Soporte completo**: TikTok, YouTube, Facebook y miles de sitios más
4. **Sin marca de agua**: Extrae videos originales sin watermarks
5. **Control total**: Selección de calidad, formato, subtítulos, etc.
6. **Sin dependencias externas**: No depende de servicios de terceros

### Implementación Propuesta:

1. **Backend**: Instalar yt-dlp en el servidor
2. **Wrapper Node.js**: Usar `@distube/yt-dlp` para integración
3. **Endpoints tRPC**: 
   - `video.getInfo` - Extraer metadatos del video
   - `video.download` - Generar enlace de descarga
4. **Procesamiento**: 
   - Extraer info con `--dump-json`
   - Obtener URL directa con `-g` o descargar y servir
5. **Fallback**: Implementar RapidAPI como backup si yt-dlp falla

### Arquitectura:

```
Cliente → tRPC → Backend (Node.js) → yt-dlp → Video URL → Cliente
```

Esta solución es más robusta, económica y sostenible a largo plazo.
