# TikTok Scraper Input Schema

Campos principales del actor clockworks/tiktok-scraper:

## Campos disponibles:

1. **hashtags** (array, opcional): Lista de hashtags de TikTok
2. **profiles** (array, opcional): Lista de nombres de usuario de TikTok
3. **searchQueries** (array, opcional): Consultas de búsqueda
4. **postURLs** (array, opcional): URLs directas de videos de TikTok
5. **resultsPerPage** (integer, opcional): Número de videos por hashtag/perfil/búsqueda (default: 1)
6. **shouldDownloadVideos** (boolean, opcional): Descargar videos (default: false)
7. **shouldDownloadCovers** (boolean, opcional): Descargar miniaturas (default: false)
8. **shouldDownloadSubtitles** (boolean, opcional): Descargar subtítulos (default: false)

## Para descargar un video específico:

```json
{
  "postURLs": ["https://www.tiktok.com/@user/video/123456"],
  "resultsPerPage": 1,
  "shouldDownloadVideos": false
}
```

**IMPORTANTE**: El campo correcto es `postURLs` (no `postUrls` ni `urls`).

## Ejemplo de respuesta:

```json
{
  "authorMeta": {
    "avatar": "url",
    "name": "username",
    "profileUrl": "url",
    "nickName": "display name"
  },
  "text": "descripción",
  "webVideoUrl": "https://www.tiktok.com/@user/video/id",
  "videoMeta": {
    "duration": 16,
    "coverUrl": "thumbnail"
  }
}
```
