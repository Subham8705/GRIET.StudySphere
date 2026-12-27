const Footer = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 text-center text-xs text-slate-500 dark:text-zinc-500 space-y-1.5">
        <p>
          <strong className="text-slate-700 dark:text-zinc-300">Disclaimer:</strong> This site is a student nano project developed by IT-B (Batch of 2027) students of GRIET. It is <u>NOT</u> an official GRIET website. Please don’t sue us — we come in peace ✌️.
        </p>
        <p>
          Want to contribute? Visit the GitHub repository:{' '}
          <a
            href="https://github.com/Subham8705/GRIET.StudySphere"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-600 dark:text-sky-400 hover:underline"
          >
            github.com/Subham8705/GRIET.StudySphere
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
