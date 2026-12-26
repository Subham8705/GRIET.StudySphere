import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Download,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  X,
  Sun,
  Moon,
  BookOpen,
} from "lucide-react";

export interface ReaderDocument {
  title: string;
  subtitle?: string;
  type: "images" | "pdf";
  sources: string[];
}

interface DocumentReaderProps {
  doc: ReaderDocument | null;
  onClose: () => void;
}

type ReadingTone = "normal" | "sepia" | "night";

const toneClasses: Record<ReadingTone, string> = {
  normal: "",
  sepia: "sepia-[.25] contrast-[0.98] brightness-[0.97]",
  night: "invert hue-rotate-180 brightness-[0.92] contrast-[0.95]",
};

export const DocumentReader = ({ doc, onClose }: DocumentReaderProps) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tone, setTone] = useState<ReadingTone>("normal");

  const totalPages = doc?.sources.length ?? 0;
  const currentSrc = doc?.sources[pageIdx];

  // Reset reader state when a new document opens
  useEffect(() => {
    if (doc) {
      setPageIdx(0);
      setZoom(100);
      setTone("normal");
      try {
        localStorage.setItem(
          "studysphere:lastRead",
          JSON.stringify({ title: doc.title, subtitle: doc.subtitle, type: doc.type, at: Date.now() })
        );
      } catch {
        // ignore storage errors
      }
    }
  }, [doc]);

  const prevPage = useCallback(() => setPageIdx((p) => Math.max(0, p - 1)), []);
  const nextPage = useCallback(
    () => setPageIdx((p) => Math.min(totalPages - 1, p + 1)),
    [totalPages]
  );

  // Keyboard navigation
  useEffect(() => {
    if (!doc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (doc.type === "images") {
        if (e.key === "ArrowLeft") prevPage();
        if (e.key === "ArrowRight") nextPage();
        if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(200, z + 20));
        if (e.key === "-") setZoom((z) => Math.max(60, z - 20));
        if (e.key === "0") setZoom(100);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [doc, prevPage, nextPage]);

  const cycleTone = () => {
    setTone((t) => (t === "normal" ? "sepia" : t === "sepia" ? "night" : "normal"));
  };

  return (
    <Dialog open={!!doc} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={`flex flex-col p-0 overflow-hidden bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700 [&>button]:hidden transition-all ${
          isFullscreen
            ? "max-w-[100vw] w-screen h-screen max-h-screen rounded-none border-0"
            : "max-w-5xl w-[96vw] h-[90vh] max-h-[92vh] rounded-2xl"
        }`}
      >
        {/* Reader Toolbar */}
        <div className="px-4 sm:px-5 py-3 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {doc?.title}
              </DialogTitle>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                {doc?.subtitle ? `${doc.subtitle} · ` : ""}
                {doc?.type === "images" ? `Page ${pageIdx + 1} of ${totalPages}` : "Local PDF Reader"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {doc?.type === "images" && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hidden sm:inline-flex text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  onClick={() => setZoom((z) => Math.max(60, z - 20))}
                  title="Zoom out (-)"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <button
                  onClick={() => setZoom(100)}
                  className="hidden sm:inline-flex text-xs font-semibold px-2 h-8 items-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  title="Reset zoom (0)"
                >
                  {zoom}%
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hidden sm:inline-flex text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  onClick={() => setZoom((z) => Math.min(200, z + 20))}
                  title="Zoom in (+)"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  onClick={cycleTone}
                  title={`Reading mode: ${tone} (click to switch)`}
                >
                  {tone === "night" ? (
                    <Moon className="h-4 w-4 text-sky-400" />
                  ) : tone === "sepia" ? (
                    <Sun className="h-4 w-4 text-amber-500" />
                  ) : (
                    <Sun className="h-4 w-4" />
                  )}
                </Button>
              </>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
              onClick={() => setIsFullscreen((f) => !f)}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen reader"}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>

            {currentSrc && (
              <>
                <a
                  href={currentSrc}
                  download
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 h-8 rounded-lg bg-sky-600 hover:bg-sky-700 text-white transition-colors"
                  title="Download"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Download</span>
                </a>
                <a
                  href={currentSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  title="Open raw file in new tab"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 ml-0.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
              onClick={onClose}
              title="Close reader (Esc)"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content Viewport */}
        <div
          className={`flex-1 overflow-auto ${
            doc?.type === "pdf"
              ? "bg-slate-200 dark:bg-slate-900"
              : tone === "night"
              ? "bg-slate-950 p-4 sm:p-6"
              : tone === "sepia"
              ? "bg-amber-50/70 dark:bg-stone-900 p-4 sm:p-6"
              : "bg-slate-100 dark:bg-slate-900 p-4 sm:p-6"
          }`}
        >
          {doc?.type === "pdf" && currentSrc ? (
            <iframe
              src={currentSrc}
              title={doc.title}
              className="w-full h-full border-0 bg-white"
            />
          ) : (
            currentSrc && (
              <div className="flex justify-center items-start min-h-full">
                <img
                  src={currentSrc}
                  alt={`${doc?.title} page ${pageIdx + 1}`}
                  style={{ width: `${zoom}%`, maxWidth: zoom <= 100 ? "48rem" : "none" }}
                  className={`h-auto rounded-lg shadow-xl bg-white border border-slate-200 dark:border-slate-700 transition-all duration-150 ${toneClasses[tone]}`}
                  loading="eager"
                />
              </div>
            )
          )}
        </div>

        {/* Bottom Page Switcher (Multi-page images) */}
        {doc?.type === "images" && totalPages > 1 && (
          <div className="px-4 py-2.5 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between sm:justify-center gap-3 shrink-0">
            <Button
              variant="outline"
              size="sm"
              disabled={pageIdx === 0}
              onClick={prevPage}
              className="h-8 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Prev
            </Button>

            <div className="flex items-center gap-1.5">
              {doc.sources.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setPageIdx(idx)}
                  className={`h-8 min-w-8 px-2 rounded-lg text-xs font-bold transition-colors ${
                    idx === pageIdx
                      ? "bg-sky-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pageIdx === totalPages - 1}
                onClick={nextPage}
                className="h-8 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
              {zoom !== 100 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hidden sm:inline-flex text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  onClick={() => setZoom(100)}
                  title="Reset zoom"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DocumentReader;
