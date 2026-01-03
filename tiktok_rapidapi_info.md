# TikTok Video Downloader API (RapidAPI)

**API ID**: elisbushaj2/tiktok-video-downloader-api
**Endpoint**: https://tiktok-video-downloader-api.p.rapidapi.com/media

## Endpoint: Download Without Video Watermark

**Método**: GET
**URL**: `https://tiktok-video-downloader-api.p.rapidapi.com/media`

### Parámetros:
- `videoUrl` (query parameter, required): URL del video de TikTok (URL encoded)

### Headers:
- `x-rapidapi-host`: tiktok-video-downloader-api.p.rapidapi.com
- `x-rapidapi-key`: {RAPIDAPI_KEY}

### Ejemplo de solicitud:

```bash
curl --request GET \
  --url 'https://tiktok-video-downloader-api.p.rapidapi.com/media?videoUrl=https%3A%2F%2Fwww.tiktok.com%2F%40khaby.lame%2Fvideo%2F7254764316308655387' \
  --header 'x-rapidapi-host: tiktok-video-downloader-api.p.rapidapi.com' \
  --header 'x-rapidapi-key: YOUR_KEY_HERE'
```

### Ejemplo de respuesta esperada:

```json
{
  "video": {
    "url": "https://...",
    "noWatermark": true
  },
  "author": {
    "username": "khaby.lame",
    "nickname": "Khabane lame"
  },
  "stats": {
    "likes": 1234567,
    "comments": 12345,
    "shares": 1234
  }
}
```

## Ventajas:
- Sin marca de agua
- Usa RapidAPI (mismo que YouTube)
- Endpoint simple con un solo parámetro
- Score 9.9/10
- Latencia: 1061ms
- Service Level: 100%
