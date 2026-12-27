import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, ExternalLink } from "lucide-react";

const STORAGE_KEY = "studysphere:aiInterviewPopupSeen";
const JOBGENESIS_URL = "https://www.jobgenesis.in/";

export const AiInterviewPopup = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(STORAGE_KEY);
      if (!seen) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore storage errors
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? handleClose() : setOpen(next))}>
      <DialogContent className="sm:max-w-md rounded-2xl bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800">
        <DialogHeader className="space-y-3">
          <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-full text-xs font-medium bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            Placement Preparation
          </div>
          <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
            Prepare for Placements with AI Interview
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
            Practice realistic AI-powered mock interviews on JobGenesis to sharpen your technical and HR answers before campus placement drives.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Maybe Later
          </Button>
          <Button asChild onClick={handleClose} className="bg-sky-600 hover:bg-sky-700 text-white">
            <a
              href={JOBGENESIS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2"
            >
              Try AI Interview
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AiInterviewPopup;
