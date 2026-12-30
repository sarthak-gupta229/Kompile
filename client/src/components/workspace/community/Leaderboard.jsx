import { Link } from "react-router-dom";
import { Crown, Laurels, Medal } from "./RankArt";
import "./leaderboard.css";

const AVATAR_COLORS = [
  { bg: "#3b2f6b", text: "#a78bfa" }, // violet
  { bg: "#1e3a5f", text: "#60a5fa" }, // blue
  { bg: "#1a4731", text: "#4ade80" }, // green
  { bg: "#4a1a2c", text: "#f472b6" }, // pink
  { bg: "#4a2a00", text: "#fb923c" }, // orange
  { bg: "#1e3a3a", text: "#2dd4bf" }, // teal
  { bg: "#3b1f1f", text: "#f87171" }, // red
  { bg: "#2d2a00", text: "#facc15" }, // yellow
];

function getInitials(username = "") {
  const parts = username.trim().split(/[-_\s]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return username.slice(0, 2).toUpperCase();
}

function getColor(username = "") {
  const idx =
    [...username].reduce((acc, c) => acc + c.charCodeAt(0), 0) %
    AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

function InitialsAvatar({ username }) {
  const { bg, text } = getColor(username);
  return (
    <span aria-hidden="true" className="size-8 rounded-full flex items-center justify-center font-bold shrink-0 text-xs"
      style={{ backgroundColor: bg, color: text }}>
      {getInitials(username)}
    </span>
  );
}

function Podium({ leaders, format, valueLabel }) {
  if (!leaders.length) return null;
  return (
    <div className="podium">
      {leaders.map(({ userId, username, value, rank }) => (
        <Link key={userId} to={`/workspace/profile/${username}`} title={username}
          className="podium-place" data-place={rank}>
          <div className="rank-portrait">
            {rank === 1 && <Crown />}
            <Laurels />
            <span aria-hidden="true">{getInitials(username)}</span>
            <Medal rank={rank} />
          </div>
          <span className="truncate max-w-full font-semibold">{username}</span>
          <strong>{format(value)}</strong>
          <span className="text-gray-400 text-xs">{valueLabel}</span>
        </Link>
      ))}
    </div>
  );
}

function Leaderboard({
  data = [],
  valueLabel = "Score",
  fractionDigits,
  loading = false,
  error = null,
  className = "",
}) {

  if (loading) {
    return (
      <div className={`pb-2 ${className}`}>
        <div className="flex items-center justify-center h-64 text-gray-500 text-sm animate-pulse">
          Loading leaderboard…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`pb-2 ${className}`}>
        <div className="flex items-center justify-center h-64 text-red-400 text-sm">
          {error}
        </div>
      </div>
    );
  }

  const formatter = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  const leaders = data.filter(({ rank }) => rank >= 1 && rank <= 3);

  return (
    <div className={`standings pb-2 ${className}`}>
      <Podium leaders={leaders} format={formatter.format} valueLabel={valueLabel} />
      <div className="standings-table border border-gray-800 rounded-2xl overflow-hidden">
        <div className="standing-row bg-white/[0.03] text-xs font-semibold text-gray-400 uppercase tracking-wider">
          <span className="text-center">Rank</span>
          <span>User</span>
          <span>{valueLabel}</span>
        </div>
        {data.map(({ userId, username, rank, value }) => (
          <Link key={userId} to={`/workspace/profile/${username}`} data-place={rank}
            className="standing-row border-t border-gray-800/60 hover:bg-white/5 transition-colors group">
            {rank <= 3 ? <Medal rank={rank} /> : <span className="text-center text-gray-400">{rank}</span>}
            <span className="flex items-center gap-3 min-w-0 max-sm:gap-1.5">
              <InitialsAvatar username={username} />
              <span className="truncate font-medium group-hover:text-orange-400">{username}</span>
            </span>
            <strong>{formatter.format(value)}</strong>
          </Link>
        ))}
        {!data.length && <p className="text-center text-gray-400 py-10">No rankings yet</p>}
      </div>
    </div>
  );
}

export default Leaderboard;
