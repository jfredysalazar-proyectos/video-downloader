import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Download, Loader2, Music, Trash2, Youtube, Facebook, CheckCircle2, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";
import { useEffect } from "react";

export default function Queue() {
  const { user, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();

  // Get user's download queue
  const { data: queue, isLoading, refetch } = trpc.queue.list.useQuery(undefined, {
    enabled: !!user,
    refetchInterval: 3000, // Refetch every 3 seconds to update status
  });

  // Delete from queue mutation
  const deleteMutation = trpc.queue.delete.useMutation({
    onSuccess: () => {
      toast.success("Eliminado de la cola");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Process queue item mutation
  const processMutation = trpc.queue.process.useMutation({
    onSuccess: (data, variables) => {
      toast.success("¡Descarga lista!");
      refetch();
      
      // Trigger download
      if (data.downloadUrl) {
        window.open(data.downloadUrl, "_blank");
      }
    },
    onError: (error) => {
      toast.error(error.message);
      refetch();
    },
  });

  const handleDelete = (queueId: number) => {
    deleteMutation.mutate({ queueId });
  };

  const handleProcess = (queueId: number) => {
    processMutation.mutate({ queueId });
  };

  // Auto-process pending items
  useEffect(() => {
    if (queue && queue.length > 0) {
      const pendingItem = queue.find((item: any) => item.status === "pending");
      if (pendingItem && !processMutation.isPending) {
        // Auto-process the first pending item
        handleProcess(pendingItem.id);
      }
    }
  }, [queue]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Inicia Sesión</h1>
          <p className="text-muted-foreground mb-6">
            Debes iniciar sesión para ver tu cola de descargas
          </p>
          <Button asChild size="lg">
            <a href={getLoginUrl()}>Iniciar Sesión</a>
          </Button>
        </div>
      </div>
    );
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "youtube":
        return <Youtube className="w-5 h-5 text-red-500" />;
      case "tiktok":
        return <Music className="w-5 h-5" />;
      case "facebook":
        return <Facebook className="w-5 h-5 text-blue-500" />;
      default:
        return <Download className="w-5 h-5" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case "failed":
        return <XCircle className="w-5 h-5 text-red-500" />;
      case "processing":
        return <Loader2 className="w-5 h-5 animate-spin text-primary" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendiente";
      case "processing":
        return "Procesando...";
      case "completed":
        return "Completado";
      case "failed":
        return "Fallido";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12 px-4">
      <div className="container max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Cola de Descargas</h1>
          <p className="text-muted-foreground">
            Gestiona tus descargas de videos en proceso
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : queue && queue.length > 0 ? (
          <div className="space-y-4">
            {queue.map((item: any) => (
              <Card key={item.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Thumbnail */}
                    {item.videoThumbnail && (
                      <img
                        src={item.videoThumbnail}
                        alt={item.videoTitle || "Video"}
                        className="w-32 h-20 object-cover rounded-lg flex-shrink-0"
                      />
                    )}

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        {getPlatformIcon(item.platform)}
                        <h3 className="font-semibold truncate">
                          {item.videoTitle || "Video sin título"}
                        </h3>
                        {item.downloadType === "audio" && (
                          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                            MP3
                          </span>
                        )}
                        {item.quality && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                            {item.quality}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(item.status)}
                        <span className="text-sm text-muted-foreground">
                          {getStatusText(item.status)}
                        </span>
                      </div>

                      {item.errorMessage && (
                        <p className="text-sm text-red-500 mb-2">{item.errorMessage}</p>
                      )}

                      <p className="text-xs text-muted-foreground truncate">
                        {item.videoUrl}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      {item.status === "completed" && item.downloadUrl && (
                        <Button
                          size="sm"
                          onClick={() => window.open(item.downloadUrl, "_blank")}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Descargar
                        </Button>
                      )}

                      {item.status === "failed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleProcess(item.id)}
                          disabled={processMutation.isPending}
                        >
                          Reintentar
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(item.id)}
                        disabled={deleteMutation.isPending || item.status === "processing"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Cola Vacía</CardTitle>
              <CardDescription>
                No tienes videos en cola. Agrega videos desde la página principal.
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  );
}
