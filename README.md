# VideoDown - Descargador de Videos de Redes Sociales

Plataforma web para descargar videos de **TikTok**, **YouTube** y **Facebook** sin marca de agua en la mejor calidad disponible.

## 🚀 Características

- ✅ **TikTok** - Descarga videos sin marca de agua
- ✅ **YouTube** - Selector de calidad (360p - 4K) + descarga de audio MP3
- ✅ **Facebook** - Descarga videos directamente desde Facebook CDN
- 🎵 **Extracción de audio** - Convierte videos de YouTube a MP3
- 📋 **Cola de descargas** - Agrega múltiples videos y descárgalos en orden
- 📊 **Historial** - Revisa tus descargas anteriores
- 🔐 **Autenticación** - Sistema de login con OAuth de Manus
- 📱 **Responsive** - Funciona en desktop, tablet y móvil

## 🛠️ Tecnologías

### Frontend
- **React 19** - Framework UI
- **Tailwind CSS 4** - Estilos
- **shadcn/ui** - Componentes UI
- **Wouter** - Routing
- **tRPC** - Type-safe API client

### Backend
- **Express 4** - Servidor HTTP
- **tRPC 11** - Type-safe API
- **Drizzle ORM** - Database ORM
- **MySQL/TiDB** - Base de datos
- **Manus OAuth** - Autenticación

### APIs Externas
- **RapidAPI YouTube API** - Descarga de videos de YouTube
- **TikTok API23** - Descarga de videos de TikTok
- **Download All in One API** - Descarga de videos de Facebook

## 📦 Instalación

### Prerrequisitos
- Node.js 22+
- pnpm
- MySQL o TiDB database

### Variables de Entorno

Crea un archivo `.env` con las siguientes variables:

```env
# Database
DATABASE_URL=mysql://user:password@host:port/database

# Authentication
JWT_SECRET=your-jwt-secret
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im
VITE_APP_ID=your-app-id
OWNER_OPEN_ID=your-owner-id
OWNER_NAME=your-name

# RapidAPI
RAPIDAPI_KEY=your-rapidapi-key

# Manus Built-in APIs
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-api-key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-forge-key

# Analytics (opcional)
VITE_ANALYTICS_ENDPOINT=your-analytics-endpoint
VITE_ANALYTICS_WEBSITE_ID=your-website-id

# App Config
VITE_APP_TITLE=VideoDown
VITE_APP_LOGO=/logo.svg
```

### Instalación de Dependencias

```bash
# Instalar dependencias
pnpm install

# Configurar base de datos
pnpm db:push

# Iniciar servidor de desarrollo
pnpm dev
```

El servidor estará disponible en `http://localhost:3000`

## 🏗️ Estructura del Proyecto

```
video_downloader/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/    # Componentes reutilizables
│   │   ├── pages/         # Páginas de la aplicación
│   │   ├── lib/           # Utilidades y configuración
│   │   └── App.tsx        # Componente principal
│   └── public/            # Archivos estáticos
├── server/                # Backend Express + tRPC
│   ├── routers.ts         # Rutas tRPC
│   ├── db.ts              # Funciones de base de datos
│   ├── ytdlp.ts           # Integración YouTube
│   ├── facebookApi.ts     # Integración Facebook
│   └── services/
│       └── tiktokApi.ts   # Integración TikTok
├── drizzle/               # Esquemas de base de datos
│   └── schema.ts
└── shared/                # Tipos compartidos
```

## 🔑 Configuración de APIs

### RapidAPI

1. Crea una cuenta en [RapidAPI](https://rapidapi.com/)
2. Suscríbete a estas APIs (plan BASIC gratuito):
   - [YouTube API](https://rapidapi.com/ytjar/api/yt-api)
   - [TikTok API23](https://rapidapi.com/Lundehund/api/tiktok-api23)
   - [Download All in One](https://rapidapi.com/uzapishop/api/instagram-downloader-download-instagram-videos-stories1)
3. Copia tu API Key y agrégala a `.env` como `RAPIDAPI_KEY`

## 📝 Uso

1. **Inicia sesión** - Haz clic en "Iniciar Sesión" en la esquina superior derecha
2. **Pega la URL** - Copia el enlace del video de TikTok, YouTube o Facebook
3. **Selecciona calidad** (YouTube) - Elige la calidad de video o descarga solo audio
4. **Descarga** - El video se agregará a la cola y se descargará automáticamente

## 🚧 Limitaciones

- **Límite de API**: El plan gratuito de RapidAPI tiene límites diarios
  - YouTube: 500 peticiones/día
  - TikTok: 100 peticiones/día
  - Facebook: 100 peticiones/día
- **Tamaño de video**: Limitado por el plan de RapidAPI
- **Plataformas soportadas**: Solo TikTok, YouTube y Facebook

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 👤 Autor

**jfredysalazar-proyectos**

## 🙏 Agradecimientos

- [Manus](https://manus.im) - Plataforma de desarrollo
- [RapidAPI](https://rapidapi.com) - APIs de descarga
- [shadcn/ui](https://ui.shadcn.com) - Componentes UI
- [Tailwind CSS](https://tailwindcss.com) - Framework CSS
