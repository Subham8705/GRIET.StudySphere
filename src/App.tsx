import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import AiInterviewPopup from "@/components/AiInterviewPopup";

const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Resources = lazy(() => import("./pages/Resources"));
const Placements = lazy(() => import("./pages/Placements"));
const PreviousPapers = lazy(() => import("./pages/PreviousPapers"));
const Projects = lazy(() => import("./pages/Projects"));
const Notes = lazy(() => import("./pages/Notes"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
    <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 text-sm font-medium">
      <div className="h-5 w-5 rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
      Loading StudySphere...
    </div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AiInterviewPopup />
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/placements" element={<Placements />} />
            <Route path="/papers" element={<PreviousPapers />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
