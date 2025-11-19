// client/src/components/OwnerBadge.jsx
export default function OwnerBadge({ owner, compact = false }) {
  if (!owner) return null;
  const avatar = owner.avatarUrl
    ? `http://localhost:5000${owner.avatarUrl}`
    : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
        owner.name || "U"
      )}`;

  return (
    <div className={`flex items-center gap-3 ${compact ? "text-sm" : ""}`}>
      <img
        className={`rounded-full border object-cover ${
          compact ? "h-8 w-8" : "h-10 w-10"
        }`}
        src={avatar}
        alt={owner.name}
      />
      <div className="min-w-0">
        <div className="font-medium text-slate-900 truncate">{owner.name}</div>
        <div className="text-slate-600 truncate">
          {owner.city || "—"}
          {owner.phone ? ` • ${owner.phone}` : ""}
        </div>
      </div>
    </div>
  );
}
