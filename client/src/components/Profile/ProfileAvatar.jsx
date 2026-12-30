import { useState } from "react";

const getInitials = (nameOrUsername) => {
  const str = (nameOrUsername || "?").trim();
  const parts = str.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return str.slice(0, 2).toUpperCase();
  }
  return parts
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
};

export default function ProfileAvatar({ src, name }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const url = typeof src === "string" ? src.trim() : src?.url;

  if (url && !url.includes("placehold") && url !== failedUrl) {
    return (
      <img
        src={url}
        alt={name}
        className="size-full object-cover"
        onError={() => setFailedUrl(url)}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={name || "Profile"}
      className="flex size-full items-center justify-center bg-linear-to-br from-orange-500 to-orange-600 font-extrabold text-[#fff] select-none"
    >
      {getInitials(name)}
    </span>
  );
}
