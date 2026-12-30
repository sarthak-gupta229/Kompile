import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, UserCog } from "lucide-react";

const steps = [
  "Open Settings and select Platforms.",
  "Enter your username for LeetCode, GitHub, Codeforces, or GeeksforGeeks.",
  "Select Save Changes. Kompile will sync your profiles automatically.",
];

export default function ProfileSetup({ onDismiss }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={onDismiss}
      aria-labelledby="setup-title"
      className="m-auto w-[min(28rem,92vw)] rounded-2xl border border-white/10 bg-[#141414] p-6 text-white shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm"
    >
      <UserCog aria-hidden="true" className="mb-4 size-11 rounded-xl bg-orange-500/10 p-2 text-orange-400" />
      <h2 id="setup-title" className="text-xl font-bold">Connect your coding profiles</h2>
      <p className="mt-2 text-sm text-gray-400">
        Add a username to see your solved problems, activity, and badges here.
      </p>
      <ol className="my-6 space-y-4">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3 text-sm leading-6">
            <span aria-hidden="true" className="size-6 shrink-0 rounded-full bg-orange-500/10 text-center font-bold text-orange-400">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button onClick={onDismiss} className="cursor-pointer rounded-lg px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5">
          Skip for now
        </button>
        <Link to="/user_data?tab=platforms" onClick={onDismiss}
          className="flex items-center gap-2 rounded-lg bg-[#ff9d3c] px-4 py-2.5 text-sm font-semibold text-black hover:bg-orange-400">
          Open Settings <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </dialog>
  );
}
