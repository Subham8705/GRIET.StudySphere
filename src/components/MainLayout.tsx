import { useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  FileText,
  Projector,
  Menu,
  X,
  Home,
  NotebookPen,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from '@/components/ThemeToggle';
import Footer from '@/pages/Footer';

const menuItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: BookOpen, label: 'Resources', path: '/resources' },
  { icon: GraduationCap, label: 'Placements', path: '/placements' },
  { icon: FileText, label: 'Previous Papers', path: '/papers' },
  { icon: Projector, label: 'Projects', path: '/projects' },
  { icon: NotebookPen, label: 'Notes', path: '/notes' },
];

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <div
      className="min-h-screen flex flex-col relative bg-fixed bg-cover bg-center bg-no-repeat text-slate-900 dark:text-zinc-100"
      style={{ backgroundImage: "url('https://sefet.in/assets/img/griet-campus.jpg')" }}
    >
      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-white/70 dark:bg-gray-900/80 z-0" />

      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link to="/" className="font-semibold text-base tracking-tight text-slate-900 dark:text-white">
            GRIET Resources
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {menuItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-sm transition-colors',
                    isActive
                      ? 'font-medium text-slate-900 dark:text-white bg-slate-100 dark:bg-zinc-800'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-900'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden p-2 rounded-md text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2 space-y-1">
            {menuItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm',
                    isActive
                      ? 'font-medium bg-slate-100 dark:bg-zinc-800 text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 py-10 px-4 sm:px-6 relative z-10">
        <div className="max-w-5xl mx-auto">{children}</div>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
