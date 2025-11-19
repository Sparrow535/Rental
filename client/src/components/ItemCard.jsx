import { Link } from "react-router-dom";
import OwnerBadge from "./OwnerBadge";

export default function ItemCard({ item }) {
  const idx = Number.isInteger(item.coverIndex) ? item.coverIndex : 0;
  const src = item.images?.[idx]
    ? `http://localhost:5000${item.images[idx]}`
    : "https://picsum.photos/640/480";

  return (
    <div
      className="card relative overflow-hidden hover:shadow-md transition focus-within:ring-2 focus-within:ring-brand-500"
      // make the parent relative so the stretched link can cover it
    >
      {/* Stretched link: makes entire card clickable & keyboard-focusable */}
      <Link
        to={`/items/${item._id}`}
        className="absolute inset-0 z-10"
        aria-label={`View ${item.title}`}
      >
        <span className="sr-only">View item</span>
      </Link>

      <div className="relative aspect-[4/3] bg-slate-100">
        <img
          src={src}
          alt={item.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          {/* Also link the title for better a11y/SEO */}
          <h3 className="font-semibold text-slate-900 line-clamp-1">
            <Link
              to={`/items/${item._id}`}
              className="hover:underline relative z-20"
            >
              {item.title}
            </Link>
          </h3>
          <div className="text-right text-sm">
            <div className="font-semibold">Nu. {item.pricePerDay}</div>
            <div className="text-slate-500">/ day</div>
          </div>
        </div>

        <OwnerBadge owner={item.owner} compact />

        <div className="text-sm text-slate-600">{item.city || "—"}</div>
      </div>
    </div>
  );
}
