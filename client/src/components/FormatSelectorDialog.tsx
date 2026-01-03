import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Loader2, Music, Video } from "lucide-react";
import { useState } from "react";

interface Format {
  formatId: string;
  quality: string;
  filesize?: number;
  ext?: string;
  height?: number;
  bitrate?: number;
}

interface FormatSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  videoFormats: Format[];
  audioFormats: Format[];
  title: string;
  thumbnail?: string;
  duration?: number;
  author?: string;
  onConfirm: (downloadType: "video" | "audio", formatId?: string, quality?: string) => void;
  isLoading?: boolean;
}

export function FormatSelectorDialog({
  open,
  onOpenChange,
  videoFormats,
  audioFormats,
  title,
  thumbnail,
  duration,
  author,
  onConfirm,
  isLoading = false,
}: FormatSelectorDialogProps) {
  const [downloadType, setDownloadType] = useState<"video" | "audio">("video");
  const [selectedVideoFormat, setSelectedVideoFormat] = useState<string>("");
  const [selectedAudioFormat, setSelectedAudioFormat] = useState<string>("");

  const handleConfirm = () => {
    if (downloadType === "video") {
      const format = videoFormats.find((f) => f.formatId === selectedVideoFormat);
      onConfirm("video", selectedVideoFormat || undefined, format?.quality);
    } else {
      const format = audioFormats.find((f) => f.formatId === selectedAudioFormat);
      onConfirm("audio", selectedAudioFormat || undefined, format?.quality);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Tamaño desconocido";
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Seleccionar Calidad y Formato</DialogTitle>
          <DialogDescription className="sr-only">Previsualización del video</DialogDescription>
        </DialogHeader>

        {/* Video Preview */}
        {thumbnail && (
          <div className="relative rounded-lg overflow-hidden bg-muted mb-4">
            <img
              src={thumbnail}
              alt={title}
              className="w-full h-48 object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            {duration && (
              <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                {formatDuration(duration)}
              </div>
            )}
          </div>
        )}

        {/* Video Info */}
        <div className="space-y-1 mb-4">
          <h3 className="font-semibold text-lg line-clamp-2">{title}</h3>
          {author && (
            <p className="text-sm text-muted-foreground">Por: {author}</p>
          )}
        </div>

        <Tabs value={downloadType} onValueChange={(v) => setDownloadType(v as "video" | "audio")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="video" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              Video
            </TabsTrigger>
            <TabsTrigger value="audio" className="flex items-center gap-2">
              <Music className="w-4 h-4" />
              Solo Audio (MP3)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="video" className="space-y-4">
            {videoFormats.length > 0 ? (
              <RadioGroup value={selectedVideoFormat} onValueChange={setSelectedVideoFormat}>
                <div className="space-y-2">
                  {videoFormats.map((format) => (
                    <div
                      key={format.formatId}
                      className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-accent cursor-pointer"
                      onClick={() => setSelectedVideoFormat(format.formatId)}
                    >
                      <RadioGroupItem value={format.formatId} id={format.formatId} />
                      <Label
                        htmlFor={format.formatId}
                        className="flex-1 cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <div className="font-semibold">{format.quality}</div>
                          <div className="text-sm text-muted-foreground">
                            {format.ext?.toUpperCase()} • {formatFileSize(format.filesize)}
                          </div>
                        </div>
                        {format.height && format.height >= 1080 && (
                          <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                            HD
                          </span>
                        )}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No hay formatos de video disponibles
              </div>
            )}
          </TabsContent>

          <TabsContent value="audio" className="space-y-4">
            {audioFormats.length > 0 ? (
              <RadioGroup value={selectedAudioFormat} onValueChange={setSelectedAudioFormat}>
                <div className="space-y-2">
                  {audioFormats.map((format) => (
                    <div
                      key={format.formatId}
                      className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-accent cursor-pointer"
                      onClick={() => setSelectedAudioFormat(format.formatId)}
                    >
                      <RadioGroupItem value={format.formatId} id={`audio-${format.formatId}`} />
                      <Label
                        htmlFor={`audio-${format.formatId}`}
                        className="flex-1 cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <div className="font-semibold">{format.quality}</div>
                          <div className="text-sm text-muted-foreground">
                            {format.ext?.toUpperCase()} • {formatFileSize(format.filesize)}
                          </div>
                        </div>
                        {format.bitrate && format.bitrate >= 256 && (
                          <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                            Alta Calidad
                          </span>
                        )}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No hay formatos de audio disponibles
              </div>
            )}
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              isLoading ||
              (downloadType === "video" ? !selectedVideoFormat : !selectedAudioFormat)
            }
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Agregando...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Agregar a Cola
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
