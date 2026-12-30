import { useState } from "react";
import { toast } from "react-hot-toast";
import { saveProjects } from "../../api/auth.api";

const emptyProject = { name: "", description: "", repository: "" };
const hasContent = project => Object.values(project).some(value => value.trim());

export default function ProjectSettings({ projects, onSaved }) {
  const [drafts, setDrafts] = useState([projects[0] ?? emptyProject, projects[1] ?? emptyProject]);
  const [saving, setSaving] = useState(false);

  function update(index, changes) {
    setDrafts(current => current.map((project, i) => i === index ? { ...project, ...changes } : project));
  }

  async function submit(event) {
    event.preventDefault();
    const entries = drafts.filter(hasContent);
    if (entries.some(project => !project.name.trim() || !project.description.trim())) {
      toast.error("Add a name and description for each project.");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveProjects(entries);
      onSaved(saved);
      setDrafts([saved[0] ?? emptyProject, saved[1] ?? emptyProject]);
      toast.success("Projects saved");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save projects. Try again.");
    } finally {
      setSaving(false);
    }
  }

  const field = "mt-2 w-full rounded-lg border border-gray-700 bg-[#1f1f1f] px-3 py-2 focus:outline-orange-400";
  return (
    <form onSubmit={submit}>
      <h1 className="text-3xl font-bold mb-2">Featured projects</h1>
      <p className="text-zinc-400 mb-6">Show up to two projects on the GitHub tab of your public profile.</p>
      <div className="grid gap-5 lg:grid-cols-2">
        {drafts.map((project, index) => (
          <fieldset key={index} disabled={saving} className="min-w-0 overflow-hidden rounded-xl border border-gray-800 bg-[#141414]">
            <img src="/assets/github-project.png" alt="" className="aspect-[3/1] w-full object-cover" />
            <div className="space-y-4 p-5 text-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Project {index + 1}</h2>
                {hasContent(project) && (
                  <button type="button" className="text-red-400 cursor-pointer" onClick={() => update(index, emptyProject)}>Remove</button>
                )}
              </div>
              <label className="block">Project name
                <input className={field} maxLength={80} required={hasContent(project)}
                  value={project.name} onChange={e => update(index, { name: e.target.value })} />
              </label>
              <label className="block">Description
                <textarea className={field} rows={4} maxLength={500} required={hasContent(project)}
                  value={project.description} onChange={e => update(index, { description: e.target.value })} />
                <span className="block text-right text-xs text-zinc-400">{project.description.length}/500</span>
              </label>
              <label className="block">GitHub repository (optional)
                <input className={field} type="url" placeholder="https://github.com/owner/repo"
                  value={project.repository} onChange={e => update(index, { repository: e.target.value })} />
              </label>
            </div>
          </fieldset>
        ))}
      </div>
      <button disabled={saving} className="mt-6 block ml-auto rounded-lg bg-[#f89f1b] px-5 py-2.5 font-semibold text-black cursor-pointer disabled:opacity-50">
        {saving ? "Saving…" : "Save projects"}
      </button>
    </form>
  );
}
