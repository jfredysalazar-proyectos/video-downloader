import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Loader2, Music, Youtube, Facebook, List } from "lucide-react";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";
import { FormatSelectorDialog } from "@/components/FormatSelectorDialog";

export default function Home() {
  const { user, loading } = useAuth();
  const [videoUrl, setVideoUrl] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showFormatDialog, setShowFormatDialog] = useState(false);
  const [currentPlatform, setCurrentPlatform] = useState<"tiktok" | "youtube" | "facebook" | null>(null);
  const [availableFormats, setAvailableFormats] = useState<any>(null);

  // Add to queue mutation
  const addToQueueMutation = trpc.queue.add.useMutation({
    onSuccess: () => {
      toast.success("Video agregado a la cola");
      setVideoUrl("");
      setIsProcessing(false);
      setShowFormatDialog(false);
    },
    onError: (error) => {
      toast.error(error.message);
      setIsProcessing(false);
    },
  });

  // Get formats query
  const getFormatsMutation = trpc.video.getFormats.useQuery(
    { url: videoUrl },
    { enabled: false }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!videoUrl.trim()) {
      toast.error("Por favor ingresa una URL");
      return;
    }

    if (!user) {
      toast.error("Debes iniciar sesión para agregar videos a la cola");
      return;
    }

    setIsProcessing(true);

    try {
      // Detect platform
      const urlLower = videoUrl.toLowerCase();
      let platform: "tiktok" | "youtube" | "facebook";

      if (urlLower.includes("tiktok.com") || urlLower.includes("vt.tiktok.com")) {
        toast.error("TikTok temporalmente no disponible debido a restricciones de la plataforma");
        setIsProcessing(false);
        return;
        // platform = "tiktok";
      } else if (
        urlLower.includes("youtube.com") ||
        urlLower.includes("youtu.be")
      ) {
        platform = "youtube";
      } else if (urlLower.includes("facebook.com") || urlLower.includes("fb.watch")) {
        platform = "facebook";
      } else {
        toast.error("Plataforma no soportada");
        setIsProcessing(false);
        return;
      }

      setCurrentPlatform(platform);

      // For YouTube, show format selector
      if (platform === "youtube") {
        try {
          const formats = await getFormatsMutation.refetch();
          
          if (formats.data && formats.data.supportsFormatSelection) {
            setAvailableFormats(formats.data);
            setShowFormatDialog(true);
            setIsProcessing(false);
            return;
          }
        } catch (error) {
          console.error("Failed to get formats:", error);
          // Continue with default quality if format fetching fails
        }
      }

      // For other platforms or if format selection not available, add directly
      addToQueueMutation.mutate({
        videoUrl,
        platform,
        downloadType: "video",
      });
    } catch (error: any) {
      toast.error(error.message || "Error al procesar el video");
      setIsProcessing(false);
    }
  };

  const handleFormatConfirm = (
    downloadType: "video" | "audio",
    formatId?: string,
    quality?: string
  ) => {
    if (!currentPlatform) return;

    setIsProcessing(true);
    addToQueueMutation.mutate({
      videoUrl,
      platform: currentPlatform,
      downloadType,
      formatId,
      quality,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-2">
            <Download className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">VideoDown</span>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <Button variant="outline" asChild>
                <Link href="/queue">
                  <List className="w-4 h-4 mr-2" />
                  Cola
                </Link>
              </Button>
            )}
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground hidden sm:inline">Hola, {user.name}</span>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/history">Historial</Link>
                </Button>
              </div>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>Iniciar Sesión</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-16 px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            Descarga Videos de <span className="text-primary">Redes Sociales</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8">
            Descarga videos de YouTube y Facebook sin marca de agua en la mejor calidad disponible
          </p>

          {/* Platform Icons */}
          <div className="flex items-center justify-center gap-4 sm:gap-8 mb-12 flex-wrap">
            <div className="flex items-center gap-2 opacity-40">
              <Music className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="font-medium text-sm sm:text-base">TikTok (No disponible)</span>
            </div>
            <div className="flex items-center gap-2">
              <Youtube className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
              <span className="font-medium text-sm sm:text-base">YouTube</span>
            </div>
            <div className="flex items-center gap-2">
              <Facebook className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
              <span className="font-medium text-sm sm:text-base">Facebook</span>
            </div>
          </div>
        </div>

        {/* Download Form */}
        <Card className="max-w-3xl mx-auto shadow-xl">
          <CardContent className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <Input
                  type="url"
                  placeholder="Pega aquí el enlace del video (TikTok, YouTube o Facebook)"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="flex-1 h-12 text-base"
                  disabled={isProcessing}
                />
                <Button
                  type="submit"
                  size="lg"
                  disabled={isProcessing || !videoUrl.trim()}
                  className="px-8 w-full sm:w-auto"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5 mr-2" />
                      Descargar
                    </>
                  )}
                </Button>
              </div>
            </form>

            <p className="text-sm text-muted-foreground mt-4 text-center">
              Soporta URLs de YouTube (videos y Shorts) y Facebook.
              {!user && " Inicia sesión para usar la cola de descargas."}
            </p>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 mt-16 max-w-5xl mx-auto">
          <Card>
            <CardContent className="p-6 text-center">
              <Download className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Sin Marca de Agua</h3>
              <p className="text-sm text-muted-foreground">
                Descarga videos sin marcas de agua en la mejor calidad disponible
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Music className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Audio MP3</h3>
              <p className="text-sm text-muted-foreground">
                Extrae solo el audio de videos de YouTube en formato MP3
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <List className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Cola de Descargas</h3>
              <p className="text-sm text-muted-foreground">
                Agrega múltiples videos a la cola y descárgalos automáticamente
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Format Selector Dialog */}
      {availableFormats && (
        <FormatSelectorDialog
          open={showFormatDialog}
          onOpenChange={setShowFormatDialog}
          videoFormats={availableFormats.videoFormats || []}
          audioFormats={availableFormats.audioFormats || []}
          title={availableFormats.title || "Video"}
          thumbnail={availableFormats.thumbnail}
          duration={availableFormats.duration}
          author={availableFormats.author}
          onConfirm={handleFormatConfirm}
          isLoading={isProcessing}
        />
      )}
    </div>
  );
}
