import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Download, Facebook, Loader2, Music, Youtube } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [url, setUrl] = useState("");
  const [videoInfo, setVideoInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getInfoMutation = trpc.video.getInfo.useMutation({
    onSuccess: (data) => {
      setVideoInfo(data);
      setIsLoading(false);
      toast.success("Información del video obtenida");
    },
    onError: (error) => {
      setIsLoading(false);
      toast.error(error.message || "Error al obtener información del video");
    },
  });

  const getDownloadUrlMutation = trpc.video.getDownloadUrl.useMutation({
    onSuccess: (data) => {
      // Open download URL in new tab
      window.open(data.downloadUrl, "_blank");
      toast.success("Descarga iniciada");
    },
    onError: (error) => {
      toast.error(error.message || "Error al obtener URL de descarga");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url.trim()) {
      toast.error("Por favor ingresa una URL");
      return;
    }

    try {
      new URL(url);
    } catch {
      toast.error("URL inválida");
      return;
    }

    setIsLoading(true);
    setVideoInfo(null);
    getInfoMutation.mutate({ url });
  };

  const handleDownload = () => {
    if (!videoInfo) return;
    getDownloadUrlMutation.mutate({ url: videoInfo.url });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
              <Download className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              VideoDown
            </h1>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Hola, {user?.name}</span>
              <Button variant="outline" size="sm" asChild>
                <a href="/history">Historial</a>
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <a href={getLoginUrl()}>Iniciar Sesión</a>
            </Button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="container py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Title */}
          <div className="space-y-4">
            <h2 className="text-5xl font-bold tracking-tight">
              Descarga Videos de{" "}
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Redes Sociales
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Descarga videos de TikTok, YouTube y Facebook sin marca de agua en la mejor calidad disponible
            </p>
          </div>

          {/* Supported Platforms */}
          <div className="flex items-center justify-center gap-6 py-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                <Music className="w-6 h-6 text-white" />
              </div>
              <span className="font-medium">TikTok</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                <Youtube className="w-6 h-6 text-white" />
              </div>
              <span className="font-medium">YouTube</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Facebook className="w-6 h-6 text-white" />
              </div>
              <span className="font-medium">Facebook</span>
            </div>
          </div>

          {/* Search Form */}
          <Card className="shadow-2xl border-2">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-3">
                  <Input
                    type="url"
                    placeholder="Pega aquí el enlace del video (TikTok, YouTube o Facebook)"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="text-lg h-14 px-6"
                    disabled={isLoading}
                  />
                  <Button type="submit" size="lg" className="px-8 h-14" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Procesando...
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5 mr-2" />
                        Obtener Video
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground text-left">
                  Soporta URLs de TikTok, YouTube (videos y Shorts) y Facebook (videos y reels)
                </p>
              </form>
            </CardContent>
          </Card>

          {/* Video Info Card */}
          {videoInfo && (
            <Card className="shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardContent className="p-6">
                <div className="flex gap-6">
                  {/* Thumbnail */}
                  <div className="flex-shrink-0">
                    <img
                      src={videoInfo.thumbnail}
                      alt={videoInfo.title}
                      className="w-48 h-32 object-cover rounded-lg"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left space-y-3">
                    <h3 className="font-semibold text-lg line-clamp-2">{videoInfo.title}</h3>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {videoInfo.author && <span>Por: {videoInfo.author}</span>}
                      {videoInfo.duration > 0 && <span>Duración: {formatDuration(videoInfo.duration)}</span>}
                      <span className="capitalize">Plataforma: {videoInfo.platform}</span>
                    </div>

                    {videoInfo.formats && videoInfo.formats.length > 0 && (
                      <div className="text-sm text-muted-foreground">
                        Calidades disponibles: {videoInfo.formats.map((f: any) => f.quality).join(", ")}
                      </div>
                    )}

                    <Button onClick={handleDownload} className="mt-4" disabled={getDownloadUrlMutation.isPending}>
                      {getDownloadUrlMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Obteniendo enlace...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4 mr-2" />
                          Descargar Video
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 pt-12">
            <Card>
              <CardContent className="p-6 text-center space-y-3">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                  <Download className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold">Sin Marca de Agua</h3>
                <p className="text-sm text-muted-foreground">
                  Descarga videos sin marcas de agua ni logos superpuestos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center space-y-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <Youtube className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold">Alta Calidad</h3>
                <p className="text-sm text-muted-foreground">
                  Obtén videos en la máxima resolución disponible, hasta 4K
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center space-y-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <Music className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold">Múltiples Plataformas</h3>
                <p className="text-sm text-muted-foreground">
                  Soporta TikTok, YouTube, Facebook y más plataformas
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 backdrop-blur-sm mt-20">
        <div className="container py-8 text-center text-sm text-muted-foreground">
          <p>© 2026 VideoDown. Descarga videos de forma rápida y sencilla.</p>
          <p className="mt-2">
            Nota: Respeta los derechos de autor y términos de servicio de cada plataforma.
          </p>
        </div>
      </footer>
    </div>
  );
}
