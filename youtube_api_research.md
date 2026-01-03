# Investigación de APIs para YouTube

## YouTube Media Downloader API (RapidAPI)

**Proveedor:** DataFanatic  
**Plataforma:** RapidAPI  
**URL:** https://rapidapi.com/DataFanatic/api/youtube-media-downloader/

### Características

- **Score:** 9.9/10
- **Latencia:** 1533ms
- **Service Level:** 100%
- **Precio:** 1-3 créditos por llamada

### Endpoints Principales

1. **Get Video Details** (Price: 1-3)
   - Obtiene detalles completos del video incluyendo URLs de descarga
   - Parámetros:
     - `videoId`: ID del video de YouTube
     - `urlAccess`: Tipo de acceso (normal, etc.)
     - `videos`: Calidad de video (auto, etc.)
     - `audios`: Calidad de audio (auto, etc.)
   
2. **Translate, Convert, Download Subtitle**
   - Descarga y convierte subtítulos

3. **List Related Videos and Playlists**
   - Lista videos relacionados

4. **List Video Comments**
   - Obtiene comentarios del video

### Ejemplo de Request

```bash
curl --request GET \
  --url 'https://youtube-media-downloader.p.rapidapi.com/v2/video/details?videoId=G33j5Qi4rE8&urlAccess=normal&videos=auto&audios=auto' \
  --header 'x-rapidapi-host: youtube-media-downloader.p.rapidapi.com' \
  --header 'x-rapidapi-key: YOUR_API_KEY'
```

### Ventajas

- Alta disponibilidad (100% service level)
- Buen score de calidad (9.9/10)
- Soporta múltiples calidades de video y audio
- No requiere binarios externos
- Funciona en cualquier entorno (desarrollo y producción)

### Desventajas

- Requiere suscripción a RapidAPI
- Costo por llamada (1-3 créditos)
- Latencia de ~1.5 segundos

### Alternativas Encontradas

1. **⚡ YouTube MP3 Audio Video downloader** (Spicy-Laika)
   - Score: 9.9
   - Latencia: 25731ms (muy alta)
   - Service Level: 94%

2. **⚡ YouTube Video FAST Downloader 24/7** (Spicy-Laika)
   - Score: 9.9
   - Latencia: 14458ms (alta)
   - Service Level: 100%

3. **YouTube Info & Download API** (Youtube Master)
   - Score: 9.9
   - Información no completa

## Recomendación

**YouTube Media Downloader API** de DataFanatic es la mejor opción por:
- Mejor latencia (1.5s vs 14-25s de alternativas)
- 100% service level
- Documentación clara
- Soporte para múltiples calidades

## Implementación Propuesta

1. Usar `axios` para llamadas HTTP a RapidAPI
2. Solicitar API key al usuario mediante `webdev_request_secrets`
3. Reemplazar `ytdlp.ts` con nuevo módulo que use esta API
4. Mantener funcionalidad de selector de calidad
5. Mantener soporte para audio MP3
