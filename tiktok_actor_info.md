# TikTok Actor Correcto

El actor correcto es: **clockworks/tiktok-scraper**

Este es el actor principal de TikTok en Apify, con:
- 111K usuarios totales
- 4.9K usuarios activos mensuales
- Rating 4.7 (171 reviews)
- Mantenido por Apify

## Capacidades

- Extrae datos de videos, hashtags y usuarios de TikTok
- Soporta URLs de videos específicos
- Puede descargar videos, subtítulos y miniaturas
- Exporta en JSON, CSV, Excel o HTML

## Estructura de salida

El actor devuelve datos con esta estructura:

```json
{
  "authorMeta": {
    "avatar": "url",
    "name": "username",
    "profileUrl": "url",
    "nickName": "display name"
  },
  "text": "descripción del video",
  "webVideoUrl": "https://www.tiktok.com/@user/video/id",
  "videoMeta": {
    "duration": 16,
    "coverUrl": "thumbnail url"
  },
  "musicMeta": {
    "musicName": "nombre",
    "musicAuthor": "autor"
  },
  "diggCount": 5344,
  "shareCount": 701,
  "playCount": 55700,
  "commentCount": 24
}
```

## Nota importante

El actor anterior que estábamos usando era "clockworks/free-tiktok-scraper" que NO EXISTE.
El actor correcto es "clockworks/tiktok-scraper".
