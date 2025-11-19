// Category theming: color chips + header images
export const categoryTheme = {
  Cameras: {
    badge: "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100",
    pill: "bg-indigo-600 hover:bg-indigo-700",
    header:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=1600&auto=format&fit=crop",
  },
  Tools: {
    badge: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100",
    pill: "bg-amber-600 hover:bg-amber-700",
    header:
      "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1600&auto=format&fit=crop",
  },
  Outdoors: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100",
    pill: "bg-emerald-600 hover:bg-emerald-700",
    header:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop",
  },
  Electronics: {
    badge: "bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-100",
    pill: "bg-cyan-600 hover:bg-cyan-700",
    header:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1600&auto=format&fit=crop",
  },
};

export function getTheme(category) {
  return (
    categoryTheme[category] || {
      badge: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
      pill: "bg-brand-600 hover:bg-brand-700",
      header:
        "https://images.unsplash.com/photo-1520975693416-35a003c6c3b3?q=80&w=1600&auto=format&fit=crop",
    }
  );
}
