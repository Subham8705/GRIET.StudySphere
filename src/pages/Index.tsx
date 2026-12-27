import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/MainLayout';
import { Card } from '@/components/ui/card';
import { BookOpen, FileText, Projector, NotebookTabs } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: BookOpen,
      title: "Study Resources",
      description: "Access comprehensive study materials and previous year question papers",
      link: "/resources",
    },
    {
      icon: NotebookTabs,
      title: "Notes",
      description: "Find semester-wise subject notes with unit-wise PDFs for easy reference",
      link: "/notes",
    },
    {
      icon: FileText,
      title: "Previous Sem Papers",
      description: "Access past semester question papers to prepare effectively",
      link: "/papers",
      badge: "GR25",
    },
    {
      icon: Projector,
      title: "Project Showcase",
      description: "Explore innovative projects by senior students",
      link: "/projects",
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-10">
        {/* Marquee Banner */}
        <div className="bg-blue-600 text-white py-2 overflow-hidden rounded-xl">
          <div className="flex whitespace-nowrap animate-marquee">
            <span className="mx-8">
              🎉 GR24 Question Papers updated! — Mid & Semester papers for 2nd Year are now available. &nbsp;&nbsp;&nbsp;
              📄 Subjects added: JAVA, Digital Logic Design, Probability & Statistics, Discrete Maths, DBMS, OS, DAA, Economics, CO&A, Full Stack Web Dev &nbsp;&nbsp;&nbsp;
              👉 Visit the Previous Papers section to access them now!
            </span>
            <span className="mx-8">
              🎉 GR24 Question Papers updated! — Mid & Semester papers for 2nd Year are now available. &nbsp;&nbsp;&nbsp;
              📄 Subjects added: JAVA, Digital Logic Design, Probability & Statistics, Discrete Maths, DBMS, OS, DAA, Economics, CO&A, Full Stack Web Dev &nbsp;&nbsp;&nbsp;
              👉 Visit the Previous Papers section to access them now!
            </span>
          </div>
        </div>

        {/* Minimal Hero */}
        <section className="text-center py-6 sm:py-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to GRIET Student Resources
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-zinc-400 max-w-xl mx-auto">
            Your complete academic companion for success at Gokaraju Rangaraju Institute of Engineering and Technology
          </p>
        </section>

        {/* 2x2 Minimal Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map((feature) => (
            <Card
              key={feature.title}
              onClick={() => navigate(feature.link)}
              className="p-5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-slate-300 dark:hover:border-zinc-700 hover:shadow-sm transition-all cursor-pointer"
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 shrink-0">
                  <feature.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                      {feature.title}
                    </h2>
                    {feature.badge && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                        {feature.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                    {feature.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </section>

        {/* Minimal Stats */}
        <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">87%</div>
              <div className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5">Placement Rate</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">100+</div>
              <div className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5">Resources Available</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">50+</div>
              <div className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5">Student Projects</div>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
};

export default Index;
