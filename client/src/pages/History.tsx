import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Calendar, Clock, Download, ExternalLink, Loader2 } from "lucide-react";
import { Link } from "wouter";

export default function History() {
  const { isAuthenticated, loading } = useAuth();
  const { data: downloads, isLoading } = trpc.video.history.useQuery(
    { limit: 50 },
    { enabled: isAuthenticated },
  );

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case "tiktok":
        return "bg-black text-white";
      case "youtube":
        return "bg-red-600 text-white";
      case "facebook":
        return "bg-blue-600 text-white";
      default:
        return "bg-gray-600 text-white";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Acceso Requerido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">Debes iniciar sesión para ver tu historial de descargas.</p>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Iniciar Sesión</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Link>
            </Button>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Historial de Descargas
            </h1>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="max-w-5xl mx-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
            </div>
          ) : !downloads || downloads.length === 0 ? (
            <Card>
              <CardContent className="py-20 text-center">
                <Download className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No hay descargas aún</h3>
                <p className="text-muted-foreground mb-6">
                  Comienza descargando videos para ver tu historial aquí
                </p>
                <Button asChild>
                  <Link href="/">Descargar Videos</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {downloads.map((download) => (
                <Card key={download.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      {/* Thumbnail */}
                      {download.videoThumbnail && (
                        <div className="flex-shrink-0">
                          <img
                            src={download.videoThumbnail}
                            alt={download.videoTitle || "Video"}
                            className="w-40 h-24 object-cover rounded-lg"
                          />
                        </div>
                      )}

                      {/* Info */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-semibold text-lg line-clamp-2">
                            {download.videoTitle || "Video sin título"}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getPlatformColor(download.platform)}`}
                          >
                            {download.platform}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(download.createdAt)}
                          </div>

                          {download.videoDuration && download.videoDuration > 0 && (
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {formatDuration(download.videoDuration)}
                            </div>
                          )}

                          {download.quality && (
                            <div className="px-2 py-0.5 bg-muted rounded text-xs font-medium">
                              {download.quality}
                            </div>
                          )}

                          {download.fileSize && (
                            <div className="px-2 py-0.5 bg-muted rounded text-xs font-medium">
                              {download.fileSize}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <Button variant="outline" size="sm" asChild>
                            <a href={download.videoUrl} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-4 h-4 mr-2" />
                              Ver Original
                            </a>
                          </Button>

                          {download.status === "completed" && download.downloadUrl && (
                            <Button size="sm" asChild>
                              <a href={download.downloadUrl} target="_blank" rel="noopener noreferrer">
                                <Download className="w-4 h-4 mr-2" />
                                Descargar
                              </a>
                            </Button>
                          )}

                          {download.status === "failed" && (
                            <span className="text-sm text-destructive">Error: {download.errorMessage}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
