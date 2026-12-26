import { useState, useMemo } from "react";
import MainLayout from "@/components/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import DocumentReader, { ReaderDocument } from "@/components/DocumentReader";
import {
  FileText,
  FolderOpen,
  Folder,
  Search,
  ExternalLink,
  BookOpen,
  Download,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";

type Regulation = "GR25" | "GR24" | "GR22";
type ViewMode = "BY_YEAR" | Regulation;
type YearKey = "1st Year" | "2nd Year" | "3rd Year" | "4th Year";

const YEAR_KEYS: YearKey[] = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

function inferYearFromSection(section: string): YearKey {
  if (section.startsWith("I-")) return "1st Year";
  if (section.startsWith("II-")) return "2nd Year";
  if (section.startsWith("III-")) return "3rd Year";
  return "4th Year";
}

function shortSectionLabel(section: string): string {
  return section
    .replace("Semester Regular Exams", "Sem")
    .replace("Semester Regular & Mid Exams", "Sem & Mid")
    .replace("Mid Examinations", "Mid")
    .replace("Mid-I Examinations", "Mid-I")
    .replace("Mid-II Examinations", "Mid-II")
    .replace(/\s*\([^)]*\)/g, "")
    .trim();
}

function canonicalSubject(name: string): string {
  const n = name.trim();
  const map: Record<string, string> = {
    "Data Structures and Algorithms": "Data Structures",
    "DEVC": "Differential Equations and Vector Calculus",
    "English": "English for Skill Enhancement",
    "Applied Physics": "Advanced Engineering Physics",
    "Computer Organisation": "Computer Organisation and Architecture",
    "Operating System": "Operating Systems",
  };
  return map[n] ?? n;
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function downloadPaper(paper: PaperEntry, reg?: string) {
  const base = `${reg ? reg + "-" : ""}${paper.subject}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (paper.pdf) {
    triggerDownload(paper.pdf, `${base}.pdf`);
  } else if (paper.images?.length) {
    paper.images.forEach((src, i) => {
      const ext = src.split(".").pop() || "png";
      setTimeout(() => {
        const suffix = paper.images!.length > 1 ? `-p${i + 1}` : "";
        triggerDownload(src, `${base}${suffix}.${ext}`);
      }, i * 160);
    });
  }
}

interface PaperEntry {
  subject: string;
  link?: string;
  images?: string[];
  pdf?: string;
  code?: string;
  set?: string;
  isNew?: boolean;
  note?: string;
}

const pyqData: Record<Regulation, Record<string, PaperEntry[]>> = {
  GR25: {
    "II-I Semester Regular Exams (Dec 2026)": [
      {
        subject: "Software Engineering",
        code: "GR25A2081",
        set: "SET – 3",
        images: [
          "/papers/gr25/se-gr25a2081-p1.png",
          "/papers/gr25/se-gr25a2081-p2.png",
        ],
      },
      {
        subject: "Economics and Accounting for Engineers",
        code: "GR25A2004",
        set: "SET – 4",
        images: [
          "/papers/gr25/eae-gr25a2004-p1.png",
          "/papers/gr25/eae-gr25a2004-p2.png",
        ],
      },
      {
        subject: "Database Management Systems",
        code: "GR25A2071",
        set: "2 Sets (2 & 3)",
        isNew: true,
        images: [
          "/papers/gr25/dbms-gr25a2071-p1.png",
          "/papers/gr25/dbms-gr25a2071-p2.png",
          "/papers/gr25/dbms-gr25a2071-set3-p1.png",
          "/papers/gr25/dbms-gr25a2071-set3-p2.jpg",
        ],
      },
      {
        subject: "Discrete Mathematics",
        code: "GR25A2076",
        set: "2 Sets (1 & 4)",
        isNew: true,
        images: [
          "/papers/gr25/dm-gr25a2076-p1.png",
          "/papers/gr25/dm-gr25a2076-p2.png",
          "/papers/gr25/dm-gr25a2076-p3.png",
          "/papers/gr25/dm-gr25a2076-set4-p1.jpg",
          "/papers/gr25/dm-gr25a2076-set4-p2.jpg",
          "/papers/gr25/dm-gr25a2076-set4-p3.jpg",
        ],
      },
      {
        subject: "Java Programming",
        code: "GR25A2070",
        set: "2 Sets (2 & 4)",
        isNew: true,
        images: [
          "/papers/gr25/java-gr25a2070-p1.png",
          "/papers/gr25/java-gr25a2070-p2.png",
          "/papers/gr25/java-gr25a2070-set4-p1.jpg",
          "/papers/gr25/java-gr25a2070-set4-p2.jpg",
        ],
      },
      {
        subject: "Environmental Science",
        code: "GR25A2001",
        set: "2 Sets (1 & 3)",
        isNew: true,
        images: [
          "/papers/gr25/es-gr25a2001-p1.png",
          "/papers/gr25/es-gr25a2001-p2.png",
          "/papers/gr25/es-gr25a2001-set1-p1.png",
          "/papers/gr25/es-gr25a2001-set1-p2.jpg",
        ],
      },
      {
        subject: "Digital Logic Design",
        code: "GR25A2069",
        set: "SET – 1",
        isNew: true,
        images: [
          "/papers/gr25/dld-gr25a2069-set1-p1.png",
          "/papers/gr25/dld-gr25a2069-set1-p2.jpg",
        ],
      },
      {
        subject: "Computer Oriented Statistical Methods",
        code: "GR25A2008",
        set: "SET – 3",
        isNew: true,
        images: [
          "/papers/gr25/cosm-gr25a2008-set3-p1.png",
          "/papers/gr25/cosm-gr25a2008-set3-p2.jpg",
        ],
      },
    ],
    "II-I Mid-I Examinations (Oct 2026)": [
      {
        subject: "Economics and Accounting for Engineers",
        code: "GR25A2004",
        set: "Mid-I",
        images: ["/papers/gr25/eae-mid1-gr25a2004.png"],
      },
      {
        subject: "Environmental Science",
        code: "GR25A2001",
        set: "Mid-I",
        images: ["/papers/gr25/es-mid1-gr25a2001.png"],
      },
      {
        subject: "Computer Oriented Statistical Methods",
        code: "GR25A2008",
        set: "Mid-I",
        images: ["/papers/gr25/cosm-mid1-gr25a2008.png"],
      },
      {
        subject: "Software Engineering",
        code: "GR25A2081",
        set: "Mid-I",
        images: ["/papers/gr25/se-mid1-gr25a2081.png"],
      },
      {
        subject: "Database Management Systems",
        code: "GR25A2071",
        set: "Mid-I",
        images: ["/papers/gr25/dbms-mid1-gr25a2071.png"],
      },
      {
        subject: "Discrete Mathematics",
        code: "GR25A2076",
        set: "Mid-I",
        images: ["/papers/gr25/dm-mid1-gr25a2076.png"],
      },
      {
        subject: "Java Programming",
        code: "GR25A2070",
        set: "Mid-I",
        images: ["/papers/gr25/java-mid1-gr25a2070.png"],
      },
      {
        subject: "Digital Logic Design",
        code: "GR25A2069",
        set: "Mid-I",
        isNew: true,
        images: ["/papers/gr25/dld-mid1-gr25a2069.png"],
      },
    ],
    "II-I Mid-II Examinations (Dec 2026)": [
      {
        subject: "Environmental Science",
        code: "GR25A2001",
        set: "Mid-II",
        images: ["/papers/gr25/es-mid2-gr25a2001.png"],
      },
      {
        subject: "Software Engineering",
        code: "GR25A2081",
        set: "Mid-II",
        images: ["/papers/gr25/se-mid2-gr25a2081.png"],
      },
      {
        subject: "Discrete Mathematics",
        code: "GR25A2076",
        set: "Mid-II",
        images: ["/papers/gr25/dm-mid2-gr25a2076.png"],
      },
      {
        subject: "Java Programming",
        code: "GR25A2070",
        set: "Mid-II",
        images: ["/papers/gr25/java-mid2-gr25a2070.png"],
      },
      {
        subject: "Database Management Systems",
        code: "GR25A2071",
        set: "Mid-II",
        images: ["/papers/gr25/dbms-mid2-gr25a2071.png"],
      },
      {
        subject: "Digital Logic Design",
        code: "GR25A2069",
        set: "Mid-II",
        isNew: true,
        images: ["/papers/gr25/dld-mid2-gr25a2069.jpg"],
      },
      {
        subject: "Computer Oriented Statistical Methods",
        code: "GR25A2008",
        set: "Mid-II",
        isNew: true,
        images: ["/papers/gr25/cosm-mid2-gr25a2008.jpg"],
      },
    ],
    "I-II Semester Regular Exams (Jul/Aug 2026)": [
      {
        subject: "Semiconductor Devices and Circuits",
        code: "GR25A1030",
        set: "SET – 3",
        images: [
          "/papers/gr25-1st-year/sdc-sem-p1.png",
          "/papers/gr25-1st-year/sdc-sem-p2.png",
        ],
      },
      {
        subject: "Advanced Engineering Physics",
        code: "GR25A1003",
        set: "SET – 2",
        images: [
          "/papers/gr25-1st-year/aep-sem-p1.png",
          "/papers/gr25-1st-year/aep-sem-p2.png",
        ],
      },
      {
        subject: "Python Programming",
        code: "GR25A1026",
        set: "SET – 2",
        images: [
          "/papers/gr25-1st-year/python-sem-p1.png",
          "/papers/gr25-1st-year/python-sem-p2.png",
        ],
      },
      {
        subject: "Differential Equations and Vector Calculus",
        code: "GR25A1002",
        set: "SET – 1",
        images: [
          "/papers/gr25-1st-year/devc-sem-p1.png",
          "/papers/gr25-1st-year/devc-sem-p2.png",
        ],
      },
      {
        subject: "English for Skill Enhancement",
        code: "GR25A1005",
        set: "SET – 3",
        images: [
          "/papers/gr25-1st-year/eng-sem-p1.png",
          "/papers/gr25-1st-year/eng-sem-p2.png",
        ],
      },
      {
        subject: "Data Structures",
        code: "GR25A1016",
        set: "SET – 1",
        images: [
          "/papers/gr25-1st-year/ds-sem-p1.png",
          "/papers/gr25-1st-year/ds-sem-p2.png",
        ],
      },
      {
        subject: "Graphics for Engineers",
        code: "GR25A1015",
        set: "SET – 1",
        images: [
          "/papers/gr25-1st-year/ge-sem-p1.png",
          "/papers/gr25-1st-year/ge-sem-p2.png",
        ],
      },
    ],
    "I-II Mid-II Examinations (Jul 2026)": [
      {
        subject: "Data Structures",
        code: "GR25A1016",
        set: "Mid-II",
        images: ["/papers/gr25-1st-year/ds-mid2.png"],
      },
      {
        subject: "Semiconductor Devices and Circuits",
        code: "GR25A1030",
        set: "Mid-II",
        images: ["/papers/gr25-1st-year/sdc-mid2.png"],
      },
      {
        subject: "Differential Equations and Vector Calculus",
        code: "GR25A1002",
        set: "Mid-II",
        images: ["/papers/gr25-1st-year/devc-mid2.png"],
      },
      {
        subject: "Python Programming",
        code: "GR25A1026",
        set: "Mid-II",
        images: ["/papers/gr25-1st-year/python-mid2.png"],
      },
      {
        subject: "Advanced Engineering Physics",
        code: "GR25A1003",
        set: "Mid-II",
        images: ["/papers/gr25-1st-year/aep-mid2.png"],
      },
      {
        subject: "English for Skill Enhancement",
        code: "GR25A1005",
        set: "Mid-II",
        images: ["/papers/gr25-1st-year/eng-mid2.png"],
      },
    ],
    "I-I Semester Regular Exams (Feb 2026)": [
      {
        subject: "Programming for Problem Solving",
        code: "GR25A1006",
        set: "SET – 1",
        images: [
          "/papers/gr25-1st-year/pps-sem-p1.png",
          "/papers/gr25-1st-year/pps-sem-p2.png",
        ],
      },
      {
        subject: "Fundamentals of Electrical Engineering",
        code: "GR25A1007",
        set: "SET – 1",
        images: [
          "/papers/gr25-1st-year/fee-sem-p1.png",
          "/papers/gr25-1st-year/fee-sem-p2.png",
        ],
      },
      {
        subject: "Linear Algebra and Function Approximation",
        code: "GR25A1001",
        set: "SET – 1",
        images: [
          "/papers/gr25-1st-year/lafa-sem-p1.png",
          "/papers/gr25-1st-year/lafa-sem-p2.png",
        ],
      },
      {
        subject: "Basics of Computer Science and Engineering",
        code: "GR25A1009",
        set: "2 Sets (3 & 4)",
        images: [
          "/papers/gr25-1st-year/bcse-sem-set4-p1.png",
          "/papers/gr25-1st-year/bcse-sem-set4-p2.png",
          "/papers/gr25-1st-year/bcse-sem-set3-p1.png",
          "/papers/gr25-1st-year/bcse-sem-set3-p2.png",
        ],
      },
      {
        subject: "Innovation and Design Thinking",
        code: "GR25A1027",
        set: "SET – 3",
        images: [
          "/papers/gr25-1st-year/idt-sem-p1.png",
          "/papers/gr25-1st-year/idt-sem-p2.png",
        ],
      },
    ],
    "I-I Mid Examinations (Nov 2025 / Jan 2026)": [
      {
        subject: "Engineering Chemistry",
        code: "GR25A1004",
        set: "Mid-I & II",
        images: [
          "/papers/gr25-1st-year/ec-mid1.png",
          "/papers/gr25-1st-year/ec-mid2.png",
        ],
      },
      {
        subject: "Innovation and Design Thinking",
        code: "GR25A1027",
        set: "Mid-II",
        images: ["/papers/gr25-1st-year/idt-mid2.png"],
      },
      {
        subject: "Fundamentals of Electrical Engineering",
        code: "GR25A1007",
        set: "Mid-II",
        images: ["/papers/gr25-1st-year/fee-mid2.png"],
      },
    ],
  },
  GR24: {
    "III-I Semester Regular Exams (Nov 2026)": [
      {
        subject: "Artificial Intelligence",
        code: "GR24A3130",
        set: "SET – 1",
        isNew: true,
        images: [
          "/papers/gr24/ai-gr24a3130-set1-p1.png",
          "/papers/gr24/ai-gr24a3130-set1-p2.png",
        ],
      },
      {
        subject: "Micro Controllers and Internet of Things",
        code: "GR24A3088",
        set: "SET – 4",
        isNew: true,
        images: [
          "/papers/gr24/mciot-gr24a3088-set4-p1.png",
          "/papers/gr24/mciot-gr24a3088-set4-p2.png",
        ],
      },
      {
        subject: "Computer Networks",
        code: "GR24A3087",
        set: "SET – 4",
        isNew: true,
        images: [
          "/papers/gr24/cn-gr24a3087-set4-p1.png",
          "/papers/gr24/cn-gr24a3087-set4-p2.png",
        ],
      },
    ],
    "III-I Mid-II Examinations (Nov 2026)": [
      {
        subject: "Machine Learning",
        code: "GR24A3082",
        set: "Mid-II",
        isNew: true,
        images: ["/papers/gr24/ml-mid2-gr24a3082.png"],
      },
      {
        subject: "Computer Networks",
        code: "GR24A3087",
        set: "Mid-II",
        isNew: true,
        images: ["/papers/gr24/cn-mid2-gr24a3087.png"],
      },
    ],
    "II-I Semester Regular Exams": [
      { subject: "Java Programming", set: "4p", images: ["/papers/gr24/java-ii-i/paper-p1.jpg", "/papers/gr24/java-ii-i/paper-p2.jpg", "/papers/gr24/java-ii-i/paper-p3.jpg", "/papers/gr24/java-ii-i/paper-p4.jpg"] },
      { subject: "Digital Logic Design", set: "4p", images: ["/papers/gr24/digital-logic-design-ii-i/paper-p1.jpg", "/papers/gr24/digital-logic-design-ii-i/paper-p2.jpg", "/papers/gr24/digital-logic-design-ii-i/paper-p3.jpg", "/papers/gr24/digital-logic-design-ii-i/paper-p4.jpg"] },
      { subject: "Probability and Statistics", set: "4p", images: ["/papers/gr24/probability-and-statistics-ii-i/paper-p1.jpg", "/papers/gr24/probability-and-statistics-ii-i/paper-p2.jpg", "/papers/gr24/probability-and-statistics-ii-i/paper-p3.jpg", "/papers/gr24/probability-and-statistics-ii-i/paper-p4.jpg"] },
      { subject: "Discrete Mathematics", set: "5p", images: ["/papers/gr24/discrete-mathematics-ii-i/paper-p1.jpg", "/papers/gr24/discrete-mathematics-ii-i/paper-p2.jpg", "/papers/gr24/discrete-mathematics-ii-i/paper-p3.jpg", "/papers/gr24/discrete-mathematics-ii-i/paper-p4.jpg", "/papers/gr24/discrete-mathematics-ii-i/paper-p5.jpg"] },
      { subject: "Database Management Systems", set: "4p", images: ["/papers/gr24/database-management-systems-ii-i/paper-p1.jpg", "/papers/gr24/database-management-systems-ii-i/paper-p2.jpg", "/papers/gr24/database-management-systems-ii-i/paper-p3.jpg", "/papers/gr24/database-management-systems-ii-i/paper-p4.jpg"] },
      { subject: "Economics and Accounting for Engineers (Supp May 2026)", set: "SET – 1 · PDF", isNew: true, pdf: "/papers/gr24/economics-and-accounting-for-engineers-ii-ii/gr24-eae-2-1-set1-may2026.pdf" },
    ],
    "II-II Semester Regular Exams": [
      { subject: "Design and Analysis of Algorithms", set: "4p", images: ["/papers/gr24/design-and-analysis-of-algorithms-ii-ii/paper-p1.jpg", "/papers/gr24/design-and-analysis-of-algorithms-ii-ii/paper-p2.jpg", "/papers/gr24/design-and-analysis-of-algorithms-ii-ii/paper-p3.jpg", "/papers/gr24/design-and-analysis-of-algorithms-ii-ii/paper-p4.jpg"] },
      { subject: "Economics and Accounting for Engineers", set: "5p", images: ["/papers/gr24/economics-and-accounting-for-engineers-ii-ii/paper-p1.jpg", "/papers/gr24/economics-and-accounting-for-engineers-ii-ii/paper-p2.jpg", "/papers/gr24/economics-and-accounting-for-engineers-ii-ii/paper-p3.jpg", "/papers/gr24/economics-and-accounting-for-engineers-ii-ii/paper-p4.jpg", "/papers/gr24/economics-and-accounting-for-engineers-ii-ii/paper-p5.jpg"] },
      { subject: "Economics and Accounting for Engineers (Reg May 2026)", set: "SET – 4 · PDF", isNew: true, pdf: "/papers/gr24/economics-and-accounting-for-engineers-ii-ii/gr24-eae-2-2-set4-may2026.pdf" },
      { subject: "Computer Organisation and Architecture", set: "4p", images: ["/papers/gr24/computer-organisation-and-architecture-ii-ii/paper-p1.jpg", "/papers/gr24/computer-organisation-and-architecture-ii-ii/paper-p2.jpg", "/papers/gr24/computer-organisation-and-architecture-ii-ii/paper-p3.jpg", "/papers/gr24/computer-organisation-and-architecture-ii-ii/paper-p4.jpg"] },
      { subject: "Full Stack Web Development", set: "4p", images: ["/papers/gr24/full-stack-web-development-ii-ii/paper-p1.jpg", "/papers/gr24/full-stack-web-development-ii-ii/paper-p2.jpg", "/papers/gr24/full-stack-web-development-ii-ii/paper-p3.jpg", "/papers/gr24/full-stack-web-development-ii-ii/paper-p4.jpg"] },
      { subject: "Operating Systems", note: "Original Drive link pointed to P&S II-I" },
    ],
  },
  GR22: {
    "IV-II Semester Regular Exams": [
      { subject: "Software Project Management", set: "2p", images: ["/papers/gr22/software-project-management-iv-ii/paper-p1.jpg", "/papers/gr22/software-project-management-iv-ii/paper-p2.jpg"] },
      { subject: "Design Patterns", set: "2p", images: ["/papers/gr22/design-patterns-iv-ii/paper-p1.jpg", "/papers/gr22/design-patterns-iv-ii/paper-p2.jpg"] },
      { subject: "E-Commerce", set: "2p", images: ["/papers/gr22/e-commerce-iv-ii/paper-p1.jpg", "/papers/gr22/e-commerce-iv-ii/paper-p2.jpg"] },
      { subject: "Economics and Accounting for Engineers (IV-I Reg Nov 2025)", set: "SET – 2 · PDF", isNew: true, pdf: "/papers/gr22/economics-and-accounting-for-engineers-ii-ii/gr22-eae-4-1-set2-nov2025.pdf" },
    ],
    "III-II Semester Regular Exams": [
      { subject: "Full Stack Development", set: "2p", images: ["/papers/gr22/full-stack-development-iii-ii/paper-p1.jpg", "/papers/gr22/full-stack-development-iii-ii/paper-p2.jpg"] },
      { subject: "UNIX Programming", set: "2p", images: ["/papers/gr22/unix-programming-iii-ii/paper-p1.jpg", "/papers/gr22/unix-programming-iii-ii/paper-p2.jpg"] },
      { subject: "Fundamental of Management and Entrepreneurship", set: "2p", images: ["/papers/gr22/fundamental-of-management-and-entrepreneurship-iii-ii/paper-p1.jpg", "/papers/gr22/fundamental-of-management-and-entrepreneurship-iii-ii/paper-p2.jpg"] },
      { subject: "Machine Learning", set: "2p", images: ["/papers/gr22/machine-learning-iii-ii/paper-p1.jpg", "/papers/gr22/machine-learning-iii-ii/paper-p2.jpg"] },
      { subject: "Data Visualization", set: "2p", images: ["/papers/gr22/data-visualization-iii-ii/paper-p1.jpg", "/papers/gr22/data-visualization-iii-ii/paper-p2.jpg"] },
    ],
    "II-II Semester Regular Exams": [
      { subject: "Operating Systems", set: "2 Sets (11p)", images: ["/papers/gr22/operating-system-ii-ii/f1-p1.jpg", "/papers/gr22/operating-system-ii-ii/f1-p2.jpg", "/papers/gr22/operating-system-ii-ii/f1-p3.jpg", "/papers/gr22/operating-system-ii-ii/f1-p4.jpg", "/papers/gr22/operating-system-ii-ii/f1-p5.jpg", "/papers/gr22/operating-system-ii-ii/f1-p6.jpg", "/papers/gr22/operating-system-ii-ii/f1-p7.jpg", "/papers/gr22/operating-system-ii-ii/f1-p8.jpg", "/papers/gr22/operating-system-ii-ii/f1-p9.jpg", "/papers/gr22/operating-system-ii-ii/f2-p1.jpg", "/papers/gr22/operating-system-ii-ii/f2-p2.jpg"] },
      { subject: "Effective Technical Communication", set: "2p", images: ["/papers/gr22/effective-technical-communication-ii-ii/paper-p1.jpg", "/papers/gr22/effective-technical-communication-ii-ii/paper-p2.jpg"] },
      { subject: "Design and Analysis of Algorithms", set: "2p", images: ["/papers/gr22/design-and-analysis-of-algorithms-ii-ii/paper-p1.jpg", "/papers/gr22/design-and-analysis-of-algorithms-ii-ii/paper-p2.jpg"] },
      { subject: "Economics and Accounting for Engineers", set: "4p", images: ["/papers/gr22/economics-and-accounting-for-engineers-ii-ii/f2-p1.jpg", "/papers/gr22/economics-and-accounting-for-engineers-ii-ii/f2-p2.jpg", "/papers/gr22/economics-and-accounting-for-engineers-ii-ii/f2-p3.jpg", "/papers/gr22/economics-and-accounting-for-engineers-ii-ii/f2-p4.jpg"] },
      { subject: "Economics and Accounting for Engineers", set: "PDF", pdf: "/papers/gr22/economics-and-accounting-for-engineers-ii-ii/eae-ques-paper.pdf" },
      { subject: "Economics and Accounting for Engineers (Supp May 2026)", set: "SET – 2 · PDF", isNew: true, pdf: "/papers/gr22/economics-and-accounting-for-engineers-ii-ii/gr22-eae-2-2-set2-may2026.pdf" },
      { subject: "Computer Organisation", set: "2p", images: ["/papers/gr22/computer-organisation-ii-ii/paper-p1.jpg", "/papers/gr22/computer-organisation-ii-ii/paper-p2.jpg"] },
      { subject: "Environmental Science", set: "2p", images: ["/papers/gr22/environmental-science-ii-ii/paper-p1.jpg", "/papers/gr22/environmental-science-ii-ii/paper-p2.jpg"] },
      { subject: "Data Communication and Computer Networks", set: "2p", images: ["/papers/gr22/data-communication-and-computer-networks-ii-ii/paper-p1.jpg", "/papers/gr22/data-communication-and-computer-networks-ii-ii/paper-p2.jpg"] },
    ],
    "II-I Semester Regular Exams": [
      { subject: "Java Programming", set: "2p", images: ["/papers/gr22/java-ii-i/paper-p1.jpg", "/papers/gr22/java-ii-i/paper-p2.jpg"] },
      { subject: "Digital Logic Design", set: "2p", images: ["/papers/gr22/digital-logic-design-ii-i/paper-p1.jpg", "/papers/gr22/digital-logic-design-ii-i/paper-p2.jpg"] },
      { subject: "Probability and Statistics", set: "3p", images: ["/papers/gr22/probability-and-statistics-ii-i/paper-p1.jpg", "/papers/gr22/probability-and-statistics-ii-i/paper-p2.jpg", "/papers/gr22/probability-and-statistics-ii-i/paper-p3.jpg"] },
      { subject: "Economics and Accounting for Engineers (Supp May 2026)", set: "SET – 1 · PDF", isNew: true, pdf: "/papers/gr22/economics-and-accounting-for-engineers-ii-ii/gr22-eae-2-1-set1-may2026.pdf" },
      { subject: "Discrete Mathematics", set: "PDF", pdf: "/papers/gr22/discrete-mathematics-ii-i/discrete-mathematics-ii-i.pdf" },
    ],
    "I-II Semester Regular & Mid Exams": [
      { subject: "Data Structures and Algorithms", set: "2 Sets (5p)", images: ["/papers/gr22/data-structures-and-algorithms-i-ii/f1-p1.jpg", "/papers/gr22/data-structures-and-algorithms-i-ii/f1-p2.jpg", "/papers/gr22/data-structures-and-algorithms-i-ii/f2-p1.jpg", "/papers/gr22/data-structures-and-algorithms-i-ii/f2-p2.jpg", "/papers/gr22/data-structures-and-algorithms-i-ii/f2-p3.jpg"] },
      { subject: "Graphics for Engineers", set: "3 Sets (9p)", images: ["/papers/gr22/graphical-engineering-i-ii/f1-p1.jpg", "/papers/gr22/graphical-engineering-i-ii/f1-p2.jpg", "/papers/gr22/graphical-engineering-i-ii/f1-p3.jpg", "/papers/gr22/graphical-engineering-i-ii/f2-p1.jpg", "/papers/gr22/graphical-engineering-i-ii/f2-p2.jpg", "/papers/gr22/graphical-engineering-i-ii/f2-p3.jpg", "/papers/gr22/graphical-engineering-i-ii/f3-p1.jpg", "/papers/gr22/graphical-engineering-i-ii/f3-p2.jpg", "/papers/gr22/graphical-engineering-i-ii/f3-p3.jpg"] },
      { subject: "DEVC", set: "Sem (3p)", images: ["/papers/gr22/devc-i-ii/f8-p1.jpg", "/papers/gr22/devc-i-ii/f8-p2.jpg", "/papers/gr22/devc-i-ii/f8-p3.jpg"] },
      { subject: "DEVC", set: "GR20 Sem (14p)", images: ["/papers/gr22/devc-i-ii/f11-p1.jpg", "/papers/gr22/devc-i-ii/f11-p2.jpg", "/papers/gr22/devc-i-ii/f11-p3.jpg", "/papers/gr22/devc-i-ii/f11-p4.jpg", "/papers/gr22/devc-i-ii/f11-p5.jpg", "/papers/gr22/devc-i-ii/f11-p6.jpg", "/papers/gr22/devc-i-ii/f11-p7.jpg", "/papers/gr22/devc-i-ii/f11-p8.jpg", "/papers/gr22/devc-i-ii/f11-p9.jpg", "/papers/gr22/devc-i-ii/f11-p10.jpg", "/papers/gr22/devc-i-ii/f11-p11.jpg", "/papers/gr22/devc-i-ii/f11-p12.jpg", "/papers/gr22/devc-i-ii/f11-p13.jpg", "/papers/gr22/devc-i-ii/f11-p14.jpg"] },
      { subject: "DEVC", set: "Mid-I Key (4p)", images: ["/papers/gr22/devc-i-ii/f7-p1.jpg", "/papers/gr22/devc-i-ii/f7-p2.jpg", "/papers/gr22/devc-i-ii/f7-p3.jpg", "/papers/gr22/devc-i-ii/f7-p4.jpg"] },
      { subject: "DEVC", set: "Mid-I · PDF", pdf: "/papers/gr22/devc-i-ii/devc-mid-1.pdf" },
      { subject: "DEVC", set: "Mid-I Q&A · PDF", pdf: "/papers/gr22/devc-i-ii/devc-mid-1-q-a.pdf" },
      { subject: "DEVC", set: "GR20 Mid-II · PDF", pdf: "/papers/gr22/devc-i-ii/devc-gr-20-mid-ii-q-paper.pdf" },
      { subject: "Applied Physics", set: "SET – 1 · PDF", pdf: "/papers/gr22/applied-physics-i-ii/22-23-sem-i-ap-qp-set1-doc.pdf" },
      { subject: "Applied Physics", set: "SET – 2 · PDF", pdf: "/papers/gr22/applied-physics-i-ii/2021-22-sem-ii-ap-gr20-qp-set2.pdf" },
      { subject: "Applied Physics", set: "SET – 3 · PDF", pdf: "/papers/gr22/applied-physics-i-ii/21-22-sem-i-ap-gr20-qp-set3n-docx.pdf" },
      { subject: "English", set: "SET – 2 · PDF", pdf: "/papers/gr22/english-i-ii/gr22-eng-set2.pdf" },
      { subject: "English", set: "Model · PDF", pdf: "/papers/gr22/english-i-ii/18-sem-ii-english-model-paper.pdf" },
    ],
    "I-I Semester Regular Exams": [
      { subject: "Engineering Chemistry", set: "2 Sets (4p)", images: ["/papers/gr22/engineering-chemistry-i-i/f1-p1.jpg", "/papers/gr22/engineering-chemistry-i-i/f1-p2.jpg", "/papers/gr22/engineering-chemistry-i-i/f2-p1.jpg", "/papers/gr22/engineering-chemistry-i-i/f2-p2.jpg"] },
      { subject: "Linear Algebra and Function Approximation", set: "2 Sets (5p)", images: ["/papers/gr22/linear-algebra-and-function-approximation-i-i/f1-p1.jpg", "/papers/gr22/linear-algebra-and-function-approximation-i-i/f1-p2.jpg", "/papers/gr22/linear-algebra-and-function-approximation-i-i/f3-p1.jpg", "/papers/gr22/linear-algebra-and-function-approximation-i-i/f3-p2.jpg", "/papers/gr22/linear-algebra-and-function-approximation-i-i/f3-p3.jpg"] },
      { subject: "Linear Algebra and Function Approximation", set: "Day 1 · PDF", pdf: "/papers/gr22/linear-algebra-and-function-approximation-i-i/lafa-22-23-day1-end-exam-paper.pdf" },
      { subject: "Linear Algebra and Function Approximation", set: "Day 2 · PDF", pdf: "/papers/gr22/linear-algebra-and-function-approximation-i-i/lafa-22-23-day2-end-exam-paper.pdf" },
      { subject: "Fundamentals of Electrical Engineering", set: "2 Sets (8p)", images: ["/papers/gr22/fundamentals-of-electrical-engineering-i-i/f1-p1.jpg", "/papers/gr22/fundamentals-of-electrical-engineering-i-i/f1-p2.jpg", "/papers/gr22/fundamentals-of-electrical-engineering-i-i/f1-p3.jpg", "/papers/gr22/fundamentals-of-electrical-engineering-i-i/f1-p4.jpg", "/papers/gr22/fundamentals-of-electrical-engineering-i-i/f1-p5.jpg", "/papers/gr22/fundamentals-of-electrical-engineering-i-i/f2-p1.jpg", "/papers/gr22/fundamentals-of-electrical-engineering-i-i/f2-p2.jpg", "/papers/gr22/fundamentals-of-electrical-engineering-i-i/f2-p3.jpg"] },
      { subject: "Programming for Problem Solving", set: "5p", images: ["/papers/gr22/programming-for-problem-solving-i-i/paper-p1.jpg", "/papers/gr22/programming-for-problem-solving-i-i/paper-p2.jpg", "/papers/gr22/programming-for-problem-solving-i-i/paper-p3.jpg", "/papers/gr22/programming-for-problem-solving-i-i/paper-p4.jpg", "/papers/gr22/programming-for-problem-solving-i-i/paper-p5.jpg"] },
    ],
  },
};

const PreviousPapers = () => {
  const [viewMode, setViewMode] = useState<ViewMode>("BY_YEAR");
  const [selectedYear, setSelectedYear] = useState<YearKey | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [readerDoc, setReaderDoc] = useState<ReaderDocument | null>(null);

  const activeRegulation: Regulation = viewMode === "BY_YEAR" ? "GR25" : viewMode;

  const yearIndex = useMemo(() => {
    type TaggedPaper = PaperEntry & { regulation: Regulation; sectionLabel: string };
    const result: Record<YearKey, Record<string, TaggedPaper[]>> = {
      "1st Year": {},
      "2nd Year": {},
      "3rd Year": {},
      "4th Year": {},
    };
    (["GR25", "GR24", "GR22"] as Regulation[]).forEach((reg) => {
      Object.entries(pyqData[reg]).forEach(([section, papers]) => {
        const yr = inferYearFromSection(section);
        const label = shortSectionLabel(section);
        papers.forEach((p) => {
          if (!p.images?.length && !p.pdf) return;
          const subj = canonicalSubject(p.subject);
          if (!result[yr][subj]) result[yr][subj] = [];
          result[yr][subj].push({ ...p, regulation: reg, sectionLabel: label });
        });
      });
    });
    return result;
  }, []);

  const totalLocalCount = useMemo(
    () =>
      Object.values(yearIndex).reduce(
        (acc, subjects) =>
          acc + Object.values(subjects).reduce((s, arr) => s + arr.length, 0),
        0
      ),
    [yearIndex]
  );

  const localCount = useMemo(
    () =>
      viewMode === "BY_YEAR"
        ? totalLocalCount
        : Object.values(pyqData[activeRegulation])
            .flat()
            .filter((p) => p.images?.length || p.pdf).length,
    [viewMode, activeRegulation, totalLocalCount]
  );

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.entries(pyqData[activeRegulation])
      .map(
        ([year, papers]) =>
          [
            year,
            q
              ? papers.filter(
                  (p) =>
                    p.subject.toLowerCase().includes(q) ||
                    (p.code && p.code.toLowerCase().includes(q)) ||
                    (p.set && p.set.toLowerCase().includes(q))
                )
              : papers,
          ] as [string, PaperEntry[]]
      )
      .filter(([, papers]) => papers.length > 0);
  }, [activeRegulation, query]);

  const filteredYearSubjects = useMemo(() => {
    if (!selectedYear) return [];
    const q = query.trim().toLowerCase();
    return Object.entries(yearIndex[selectedYear])
      .filter(([subj, papers]) => {
        if (!q) return true;
        return (
          subj.toLowerCase().includes(q) ||
          papers.some(
            (p) =>
              p.subject.toLowerCase().includes(q) ||
              (p.code && p.code.toLowerCase().includes(q)) ||
              p.regulation.toLowerCase().includes(q)
          )
        );
      })
      .sort(([a], [b]) => a.localeCompare(b));
  }, [selectedYear, yearIndex, query]);

  const globalSearchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (viewMode !== "BY_YEAR" || selectedYear || !q) return [];
    const matches: Array<{ year: YearKey; subject: string; count: number }> = [];
    YEAR_KEYS.forEach((yr) => {
      Object.entries(yearIndex[yr]).forEach(([subj, papers]) => {
        if (
          subj.toLowerCase().includes(q) ||
          papers.some(
            (p) =>
              (p.code && p.code.toLowerCase().includes(q)) ||
              p.regulation.toLowerCase().includes(q)
          )
        ) {
          matches.push({ year: yr, subject: subj, count: papers.length });
        }
      });
    });
    return matches;
  }, [viewMode, selectedYear, query, yearIndex]);

  const openPaperReader = (paper: PaperEntry, reg?: string) => {
    const subtitle = [reg, paper.code, paper.set].filter(Boolean).join(" · ");
    if (paper.images?.length) {
      setReaderDoc({
        title: paper.subject,
        subtitle,
        type: "images",
        sources: paper.images,
      });
    } else if (paper.pdf) {
      setReaderDoc({
        title: paper.subject,
        subtitle,
        type: "pdf",
        sources: [paper.pdf],
      });
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Previous Year Question Papers
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
              Browse by year folder or regulation — view in the reader or download directly.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subject or code..."
              className="pl-9 h-9 rounded-lg bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800"
            />
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
            {(
              [
                { id: "BY_YEAR", label: "By Year" },
                { id: "GR25", label: "GR25" },
                { id: "GR24", label: "GR24" },
                { id: "GR22", label: "GR22" },
              ] as { id: ViewMode; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setViewMode(tab.id);
                  setSelectedYear(null);
                  setSelectedSubject(null);
                }}
                className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === tab.id
                    ? "bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 dark:text-zinc-400">
            {`${localCount} local papers · no Drive required`}
          </span>
        </div>

        {viewMode === "BY_YEAR" ? (
          <div className="space-y-4">
            {/* Breadcrumb */}
            {(selectedYear || selectedSubject) && (
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-400">
                <button
                  onClick={() => {
                    if (selectedSubject) {
                      setSelectedSubject(null);
                    } else {
                      setSelectedYear(null);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  onClick={() => {
                    setSelectedYear(null);
                    setSelectedSubject(null);
                  }}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  All Years
                </button>
                {selectedYear && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                    <button
                      onClick={() => setSelectedSubject(null)}
                      className={
                        !selectedSubject
                          ? "font-medium text-slate-900 dark:text-white"
                          : "hover:text-slate-900 dark:hover:text-white"
                      }
                    >
                      {selectedYear}
                    </button>
                  </>
                )}
                {selectedSubject && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                    <span className="font-medium text-slate-900 dark:text-white truncate">
                      {selectedSubject}
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Level 1: Year Folders */}
            {!selectedYear ? (
              query.trim() ? (
                globalSearchMatches.length === 0 ? (
                  <Card className="p-8 text-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                      No subjects matched <span className="font-medium">“{query}”</span>.
                    </p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {globalSearchMatches.map(({ year, subject, count }) => (
                      <button
                        key={`${year}-${subject}`}
                        onClick={() => {
                          setSelectedYear(year);
                          setSelectedSubject(subject);
                        }}
                        className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800/70 transition-colors text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Folder className="h-5 w-5 text-slate-500 dark:text-zinc-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {subject}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-zinc-400">
                              {year} · {count} {count === 1 ? "paper" : "papers"}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                )
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {YEAR_KEYS.map((yr) => {
                    const subjects = Object.keys(yearIndex[yr]);
                    const papersCount = Object.values(yearIndex[yr]).reduce(
                      (acc, arr) => acc + arr.length,
                      0
                    );
                    return (
                      <button
                        key={yr}
                        onClick={() => setSelectedYear(yr)}
                        className="flex items-center justify-between gap-4 p-5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800/70 transition-colors text-left group"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200">
                            <Folder className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="text-base font-semibold text-slate-900 dark:text-white">
                              {yr}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                              {subjects.length} subjects · {papersCount} papers
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-zinc-200 transition-colors" />
                      </button>
                    );
                  })}
                </div>
              )
            ) : !selectedSubject ? (
              /* Level 2: Subject Folders inside selected Year */
              filteredYearSubjects.length === 0 ? (
                <Card className="p-8 text-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                  <p className="text-sm text-slate-600 dark:text-zinc-400">
                    No subjects matched <span className="font-medium">“{query}”</span> in {selectedYear}.
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredYearSubjects.map(([subj, papers]) => {
                    const regs = Array.from(new Set(papers.map((p) => p.regulation)));
                    return (
                      <button
                        key={subj}
                        onClick={() => setSelectedSubject(subj)}
                        className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800/70 transition-colors text-left group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Folder className="h-5 w-5 text-slate-500 dark:text-zinc-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-slate-900 dark:text-zinc-100 truncate">
                              {subj}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                              {papers.length} {papers.length === 1 ? "paper" : "papers"} · {regs.join(", ")}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )
            ) : (
              /* Level 3: All Papers for selected Subject (View + Download) */
              <Card className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <CardHeader className="py-3.5 px-5 border-b border-slate-100 dark:border-zinc-800">
                  <CardTitle className="text-base font-semibold flex items-center justify-between text-slate-900 dark:text-white">
                    <span className="flex items-center gap-2">
                      <FolderOpen className="h-4 w-4 text-slate-500 dark:text-zinc-400" />
                      {selectedSubject}
                    </span>
                    <span className="text-xs font-normal text-slate-500 dark:text-zinc-400">
                      {(yearIndex[selectedYear][selectedSubject] || []).length}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2 sm:p-3">
                  <ul className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                    {(yearIndex[selectedYear][selectedSubject] || []).map((paper, idx) => (
                      <li
                        key={`${paper.regulation}-${paper.code ?? ""}-${paper.set ?? ""}-${idx}`}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/70 transition-colors"
                      >
                        <button
                          onClick={() => openPaperReader(paper, paper.regulation)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                        >
                          <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                          <span className="text-sm font-medium text-slate-900 dark:text-zinc-100 truncate">
                            {paper.sectionLabel}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[11px] font-medium shrink-0">
                            {paper.regulation}
                          </span>
                          {paper.set && (
                            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-[11px] font-medium shrink-0">
                              {paper.set}
                            </span>
                          )}
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {paper.code && (
                            <span className="hidden md:inline font-mono text-xs text-slate-500 dark:text-zinc-400 mr-1">
                              {paper.code}
                            </span>
                          )}
                          <button
                            onClick={() => openPaperReader(paper, paper.regulation)}
                            title="View in reader"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">View</span>
                          </button>
                          <button
                            onClick={() => downloadPaper(paper, paper.regulation)}
                            title="Download"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Download</span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        ) : filteredSections.length === 0 ? (
          <Card className="p-8 text-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              No subjects matched <span className="font-medium">“{query}”</span> in {activeRegulation}.
            </p>
          </Card>
        ) : (
          <div className="space-y-5">
            {filteredSections.map(([sectionTitle, papers]) => (
              <Card
                key={sectionTitle}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
              >
                <CardHeader className="py-3.5 px-5 border-b border-slate-100 dark:border-zinc-800">
                  <CardTitle className="text-base font-semibold flex items-center justify-between text-slate-900 dark:text-white">
                    <span className="flex items-center gap-2">
                      <FolderOpen className="h-4 w-4 text-slate-500 dark:text-zinc-400" />
                      {sectionTitle}
                    </span>
                    <span className="text-xs font-normal text-slate-500 dark:text-zinc-400">
                      {papers.length}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2 sm:p-3">
                  <ul className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                    {papers.map((paper, index) =>
                      paper.images || paper.pdf ? (
                        <li
                          key={`${paper.subject}-${paper.code ?? ""}-${paper.set ?? ""}-${index}`}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/70 transition-colors group"
                        >
                          <button
                            onClick={() => openPaperReader(paper, activeRegulation)}
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                          >
                            <FileText className="h-4 w-4 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0" />
                            <span className="text-sm font-medium text-slate-900 dark:text-zinc-100 truncate">
                              {paper.subject}
                            </span>
                          </button>
                          <div className="flex items-center gap-2 shrink-0 text-xs text-slate-500 dark:text-zinc-400">
                            {paper.code && <span className="hidden sm:inline font-mono">{paper.code}</span>}
                            {paper.set && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-medium">
                                {paper.set}
                              </span>
                            )}
                            <button
                              onClick={() => openPaperReader(paper, activeRegulation)}
                              title="View in reader"
                              className="p-1 rounded hover:bg-sky-50 dark:hover:bg-sky-950/40 text-sky-600 dark:text-sky-400 transition-colors"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => downloadPaper(paper, activeRegulation)}
                              title="Download"
                              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ) : !paper.link ? (
                        <li
                          key={`${paper.subject}-${index}`}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg opacity-75"
                        >
                          <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-zinc-400 min-w-0">
                            <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                            <span className="truncate">{paper.subject}</span>
                          </div>
                          {paper.note && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 shrink-0">
                              {paper.note}
                            </span>
                          )}
                        </li>
                      ) : (
                        <li
                          key={index}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800/70 transition-colors"
                        >
                          <a
                            href={paper.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2.5 text-sm text-sky-700 dark:text-sky-400 hover:underline min-w-0"
                          >
                            <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                            <span className="truncate">{paper.subject}</span>
                            <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                          </a>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {paper.note && (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                                Check link
                              </span>
                            )}
                            {paper.isNew && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                                New
                              </span>
                            )}
                          </div>
                        </li>
                      )
                    )}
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

export default PreviousPapers;
