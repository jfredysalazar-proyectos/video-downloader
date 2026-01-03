# Investigación de API de TikTok

## Apify - Fast TikTok Downloader

**URL:** https://apify.com/wilcode/fast-tiktok-downloader-without-watermark

### Características
- Descarga videos de TikTok sin marca de agua
- No requiere proxy
- Resultados ultra-rápidos
- Datos estructurados en JSON
- Incluye información del autor, métricas de engagement (likes, shares, comments)
- Enlaces de descarga directos para video, foto y audio

### Precios
- **$5.00 por 1,000 resultados**
- **$0.005 por solicitud**
- Ideal para uso a gran escala

### Ejemplo de Input
```json
{
  "url": "https://www.tiktok.com/@user/video/1234567890",
  "apiVersion": "v1"
}
```

### Ejemplo de Output (Éxito)
```json
{
  "status": "success",
  "result": {
    "type": "video",
    "desc": "Video description",
    "author": {
      "avatar": "https://...",
      "nickname": "username"
    },
    "statistics": {
      "likeCount": "371",
      "commentCount": "7",
      "shareCount": "6"
    },
    "video": "https://download-url",
    "music": "https://music-url"
  }
}
```

### Ventajas
- No requiere proxy (a diferencia de otras soluciones)
- Muy rápido
- Precio competitivo
- API bien documentada
- Mantenido por la comunidad

### Desventajas
- Requiere cuenta de Apify
- Costo por uso (no gratuito)
- Dependencia de servicio externo

## Alternativa: tiktok-scraper (npm)

**Paquete:** tiktok-scraper (npm)
- Gratuito pero no mantenido activamente
- Puede ser bloqueado por TikTok
- Requiere manejo de proxies

## Decisión

**Usar Apify Fast TikTok Downloader** por:
1. Precio razonable ($0.005 por video)
2. No requiere proxy
3. Rápido y confiable
4. API bien documentada
5. Mantenido activamente
