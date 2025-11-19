import { Link } from "react-router-dom";

export default function Home() {
  const hero =
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=1600&auto=format&fit=crop";
  return (
    <div>
      <section className="relative overflow-hidden">
        <img src={hero} className="hero-img" alt="" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900/20" />
        <div className="container py-16 sm:py-24">
          <div className="max-w-2xl text-white">
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Borrow smarter. Earn from what you own.
            </h1>
            <p className="mt-4 text-lg text-slate-200">
              Rent cameras, tools, and more from people near you—securely and
              easily.
            </p>
            <div className="mt-6 flex gap-3">
              <Link
                to="/browse"
                className="btn bg-white text-slate-900 hover:bg-slate-100"
              >
                Browse items
              </Link>
              <Link
                to="/new"
                className="btn-outline border-white/70 text-white hover:bg-white/10"
              >
                List an item
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid gap-6 lg:grid-cols-3">
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900">Trust & Safety</h3>
            <p className="mt-2 text-slate-600">
              Secure sessions and protected data using httpOnly cookies and
              validation.
            </p>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900">Simple Listings</h3>
            <p className="mt-2 text-slate-600">
              Post items with photos, categories, pricing, and availability
              windows.
            </p>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900">Clear Workflow</h3>
            <p className="mt-2 text-slate-600">
              Requests, approvals, and reviews keep both sides informed.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
