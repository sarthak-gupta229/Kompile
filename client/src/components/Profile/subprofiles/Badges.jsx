import { useEffect, useState } from "react";
import { Award } from "lucide-react";
import { getUserBadges } from "../../../api/platformApi";

const labels = {
  leetcode: "LeetCode",
  github: "GitHub",
  gfg: "GeeksforGeeks",
  codeforces: "Codeforces",
};

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeZone: "UTC",
});

function BadgeCard({ badge }) {
  const [broken, setBroken] = useState(false);
  const date = Date.parse(badge.earnedAt);
  return (
    <li className="flex flex-col items-center rounded-xl border border-white/10 bg-[#111111] p-4 text-center">
      {badge.icon && !broken ? (
        <img src={badge.icon} alt="" loading="lazy" referrerPolicy="no-referrer"
          className="size-20 object-contain" onError={() => setBroken(true)} />
      ) : (
        <Award aria-hidden="true" className="size-20 p-3 text-orange-400" />
      )}
      <span className="mt-3 text-sm font-semibold break-words max-w-full">{badge.name}</span>
      {Number.isFinite(date) && (
        <time dateTime={badge.earnedAt} className="mt-1 text-xs text-gray-400">
          {dateFormat.format(date)}
        </time>
      )}
    </li>
  );
}

export default function Badges({ username }) {
  const [groups, setGroups] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getUserBadges(username, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setGroups(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setGroups([{ status: "unavailable" }]);
      });
    return () => controller.abort();
  }, [username, attempt]);

  if (!groups) return <p role="status" className="text-gray-400">Loading badges…</p>;
  if (!groups.length) return <p className="text-gray-400">No platforms connected.</p>;

  const available = groups.filter(group => group.status === "ok");
  const unavailable = groups.filter(group => group.status === "unavailable");
  const unsupported = groups.filter(group => group.status === "unsupported");
  const names = list => list.map(group => labels[group.platform]).join(" and ");

  return (
    <div className="space-y-6">
      {available.map(({ platform, badges }) => (
        <section key={platform}>
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            {labels[platform]}
            <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-xs text-orange-400">{badges.length}</span>
          </h3>
          {badges.length ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,145px),1fr))] gap-3">
              {badges.map(badge => <BadgeCard key={badge.id} badge={badge} />)}
            </ul>
          ) : <p className="text-sm text-gray-400">No public badges to display.</p>}
        </section>
      ))}
      {unavailable.length > 0 && (
        <p role="status" className="text-sm text-gray-400">
          Couldn’t load {names(unavailable)} badges.{" "}
          <button className="text-orange-400 underline" onClick={() => {
            setGroups(null);
            setAttempt(value => value + 1);
          }}>Try again</button>
        </p>
      )}
      {unsupported.length > 0 && (
        <p className="text-sm text-gray-400">Badge data isn’t available from {names(unsupported)}.</p>
      )}
    </div>
  );
}
