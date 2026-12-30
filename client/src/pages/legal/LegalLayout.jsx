import { Link, useNavigate } from "react-router-dom";
import GridComponent from "../../components/GridComponent";

export default function LegalLayout({
  title,
  subtitle,
  lastUpdated,
  activePage,
  sections,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/login");
    }
  };

  return (
    <GridComponent>
      <div className="min-h-screen flex flex-col text-white font-sans">
        <nav className="sticky top-0 z-40 backdrop-blur-md bg-black/75 border-b border-white/[0.07] px-6 md:px-10 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="text-gray-300 hover:text-white flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer bg-transparent border border-white/10 text-sm"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span>Back</span>
            </button>
            <Link
              to="/"
              className="text-white font-extrabold text-xl tracking-tight no-underline"
            >
              Kom<span className="text-orange-500">pile</span>
            </Link>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <Link
              to="/terms"
              className={`no-underline transition-colors ${
                activePage === "terms"
                  ? "text-orange-500 font-semibold"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Terms
            </Link>
            <Link
              to="/privacy"
              className={`no-underline transition-colors ${
                activePage === "privacy"
                  ? "text-orange-500 font-semibold"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Privacy
            </Link>
            <Link
              to="/login"
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 rounded-lg font-semibold no-underline transition-colors"
            >
              Sign In
            </Link>
          </div>
        </nav>

        <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-12 md:py-16">
          <div className="mb-10 border-b border-white/10 pb-8">
            <span className="inline-block text-xs font-mono uppercase tracking-widest text-orange-500 bg-orange-500/10 border border-orange-500/25 px-3 py-1 rounded-full mb-4">
              Legal
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
              {title}
            </h1>
            <p className="text-gray-400 text-base md:text-lg leading-relaxed max-w-2xl">
              {subtitle}
            </p>
            <p className="text-zinc-500 text-xs mt-4 font-mono">
              Last updated: {lastUpdated}
            </p>
          </div>

          <div className="space-y-6">
            {sections.map((section, idx) => (
              <section
                key={section.heading}
                className="rounded-2xl bg-zinc-950/85 border border-white/[0.08] p-6 md:p-7"
              >
                <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2.5">
                  <span className="text-orange-500 font-mono text-sm">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <span>{section.heading}</span>
                </h2>
                <div className="space-y-3 text-gray-300 text-sm md:text-[15px] leading-relaxed">
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc pl-5 space-y-1.5 text-gray-400">
                      {section.bullets.map((item, bIdx) => (
                        <li key={bIdx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <span>© {new Date().getFullYear()} Kompile. All rights reserved.</span>
            <div className="flex items-center gap-5">
              <Link
                to="/terms"
                className="text-gray-400 hover:text-orange-500 no-underline transition-colors"
              >
                Terms &amp; Conditions
              </Link>
              <Link
                to="/privacy"
                className="text-gray-400 hover:text-orange-500 no-underline transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="/login"
                className="text-gray-400 hover:text-orange-500 no-underline transition-colors"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        </main>
      </div>
    </GridComponent>
  );
}
