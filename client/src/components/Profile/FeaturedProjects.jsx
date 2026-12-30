import { useId, useState } from "react";
import { ArrowUpRight, ChevronDown, Pencil, Plus } from "lucide-react";
import { Link } from "react-router-dom";

function ProjectCard({ project }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <article className="overflow-hidden rounded-xl border border-[#2e2e2e] bg-[#111111]">
      <img src="/assets/github-project.png" alt="" className="w-full aspect-[3/1] object-cover" />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left font-semibold hover:bg-white/5 focus-visible:outline-offset-[-3px]"
      >
        <span className="break-all">{project.name}</span>
        <ChevronDown aria-hidden="true" size={18} className={`shrink-0 text-orange-400 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div id={id} inert={!open}
        className={`grid motion-safe:transition-[grid-template-rows] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="px-4 pb-4 text-sm text-gray-300">
            <p className="whitespace-pre-wrap break-words leading-relaxed">{project.description}</p>
            {project.repository && (
              <a href={project.repository} target="_blank" rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 font-semibold text-orange-400 hover:underline">
                View repository <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function FeaturedProjects({ projects = [], isOwner }) {
  if (!isOwner && !projects.length) return null;
  const Icon = projects.length < 2 ? Plus : Pencil;
  return (
    <section className="mb-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-lg font-semibold">Featured projects</h2>
        {isOwner && (
          <Link to="/user_data?tab=projects" className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500/10 px-3 py-2 text-sm font-semibold text-orange-400 hover:bg-orange-500/20">
            <Icon size={16} aria-hidden="true" />
            {projects.length < 2 ? "Add project" : "Edit projects"}
          </Link>
        )}
      </div>
      {projects.length ? (
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {projects.map((project, index) => <ProjectCard key={index} project={project} />)}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-gray-700 p-5 text-sm text-gray-400">
          Share up to two projects on your public profile.
        </p>
      )}
    </section>
  );
}
