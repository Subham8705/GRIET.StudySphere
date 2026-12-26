import { useState, useMemo } from "react";
import MainLayout from "../components/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { notesData } from "../data/notesData";
import DocumentReader, { ReaderDocument } from "@/components/DocumentReader";
import { BookOpen, FileText, Search, FolderOpen } from "lucide-react";

interface UnitItem {
  name: string;
  link: string;
}

interface SubjectItem {
  subject: string;
  units: UnitItem[];
}

const typedNotesData = notesData as Record<string, SubjectItem[]>;

const Notes = () => {
  const classOptions = Object.keys(typedNotesData);
  const [selectedClass, setSelectedClass] = useState<string>(classOptions[0] ?? "");
  const [query, setQuery] = useState("");
  const [readerDoc, setReaderDoc] = useState<ReaderDocument | null>(null);

  const visibleSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    // When searching, search across ALL semesters so students find anything fast
    if (q) {
      const results: { className: string; subject: string; units: UnitItem[] }[] = [];
      for (const [className, subjects] of Object.entries(typedNotesData)) {
        for (const subj of subjects) {
          const subjectMatch = subj.subject.toLowerCase().includes(q);
          const matchingUnits = subjectMatch
            ? subj.units
            : subj.units.filter((u) => u.name.toLowerCase().includes(q));
          if (matchingUnits.length > 0) {
            results.push({ className, subject: subj.subject, units: matchingUnits });
          }
        }
      }
      return results;
    }

    return (typedNotesData[selectedClass] ?? []).map((subj) => ({
      className: selectedClass,
      subject: subj.subject,
      units: subj.units,
    }));
  }, [selectedClass, query]);

  const openPdfReader = (subject: string, className: string, unit: UnitItem) => {
    setReaderDoc({
      title: `${subject} — ${unit.name}`,
      subtitle: `${className} · Stored in repo`,
      type: "pdf",
      sources: [unit.link],
    });
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Class Notes Reader
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              All notes are hosted locally inside this repo — click any unit to open it in the fullscreen PDF reader.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any subject or unit..."
              className="pl-9 rounded-xl bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700"
            />
          </div>
        </div>

        {/* Semester Pill Tabs */}
        {!query && (
          <div className="flex flex-wrap gap-2">
            {classOptions.map((className) => (
              <button
                key={className}
                onClick={() => setSelectedClass(className)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                  selectedClass === className
                    ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                    : "bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-600"
                }`}
              >
                {className}
              </button>
            ))}
          </div>
        )}

        {/* Subject Cards */}
        {visibleSubjects.length === 0 ? (
          <Card className="p-10 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/60">
            <p className="text-slate-600 dark:text-slate-400">
              No notes matched <span className="font-semibold">“{query}”</span>.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleSubjects.map((item) => (
              <Card
                key={`${item.className}-${item.subject}`}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 backdrop-blur-md shadow-sm flex flex-col"
              >
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
                      {item.className}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {item.units.length} {item.units.length === 1 ? "PDF" : "PDFs"}
                    </span>
                  </div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-start gap-2 leading-snug">
                    <FolderOpen className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    {item.subject}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-3 flex-1">
                  <ul className="space-y-1.5">
                    {item.units.map((unit) => (
                      <li key={unit.link}>
                        <button
                          onClick={() => openPdfReader(item.subject, item.className, unit)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:text-sky-700 dark:hover:text-sky-300 transition-colors group"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <FileText className="h-4 w-4 text-slate-400 group-hover:text-sky-500 shrink-0" />
                            <span className="truncate">{unit.name}</span>
                          </span>
                          <BookOpen className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 text-sky-500 shrink-0 transition-opacity" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <DocumentReader doc={readerDoc} onClose={() => setReaderDoc(null)} />
    </MainLayout>
  );
};

export default Notes;
