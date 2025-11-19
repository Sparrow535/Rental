import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // ✅ added useNavigate import
import api from "../api";
import { getTheme } from "../theme";
import { useAuth } from "../context/AuthContext";
import OwnerBadge from "../components/OwnerBadge";

export default function ItemDetail() {
  const { id } = useParams();
  const { user, ready } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // 🚫 Protect the page — redirect if not logged in
  useEffect(() => {
    if (ready && !user) {
      navigate("/login");
    }
  }, [ready, user, navigate]);

  // ✅ Fetch item only when user is authenticated
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data } = await api.get(`/items/${id}`);
        setItem(data.item);
      } catch (e) {
        console.error(e);
      }
    })();
  }, [id, user]);

  // ---- helpers
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
  }, []);
  const minEnd = useMemo(() => start || today, [start, today]);

  const isOwner = useMemo(() => {
    if (!user || !item) return false;
    const ownerId =
      typeof item.owner === "string" ? item.owner : item.owner?._id;
    return ownerId && (ownerId === user.id || ownerId === user._id);
  }, [user, item]);

  const dayCount = useMemo(() => {
    if (!start || !end) return 0;
    const s = new Date(start);
    const e = new Date(end);
    const ms = e - s;
    if (isNaN(ms) || ms <= 0) return 0;
    return Math.ceil(ms / (1000 * 60 * 60 * 24));
  }, [start, end]);

  async function requestRental() {
    setMsg("");
    if (isOwner) {
      setMsg("You can't request your own item.");
      return;
    }
    if (!start || !end) {
      setMsg("Pick start and end dates.");
      return;
    }
    if (dayCount <= 0) {
      setMsg("End date must be after start date.");
      return;
    }

    // Optional client-side availability check
    if (item.availableFrom && start < item.availableFrom.slice(0, 10)) {
      setMsg("Start date is before the item's availability window.");
      return;
    }
    if (item.availableTo && end > item.availableTo.slice(0, 10)) {
      setMsg("End date exceeds the item's availability window.");
      return;
    }

    try {
      setBusy(true);
      await api.post("/rentals", {
        itemId: id,
        startDate: start,
        endDate: end,
      });
      setMsg("Request sent!");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to request");
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <div className="container py-10">Checking session...</div>;
  if (!item) return <div className="container py-10">Loading...</div>;

  const theme = getTheme(item.category);
  const headerImg = theme.header;
  const idx = Number.isInteger(item.coverIndex) ? item.coverIndex : 0;
  const mainImg = item.images?.[idx]
    ? `http://localhost:5000${item.images[idx]}`
    : headerImg;

  const priceEstimate = dayCount > 0 ? dayCount * (item.pricePerDay || 0) : 0;

  return (
    <div>
      <section className="relative overflow-hidden">
        <img src={headerImg} className="hero-img" alt="" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900/10" />
        <div className="container section-narrow text-white">
          <h2 className="text-3xl font-bold">{item.title}</h2>
          <div className="mt-2 flex items-center gap-3">
            <span
              className={`badge ${theme.badge} bg-white/90 !text-slate-800 !ring-white/50`}
            >
              {item.category || "General"}
            </span>
            <span className="text-slate-200">{item.city || "—"}</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid items-start gap-6 lg:grid-cols-2">
          <div className="card overflow-hidden">
            <img
              className="w-full object-cover"
              style={{ maxHeight: 480 }}
              src={mainImg}
              alt={item.title}
            />
          </div>

          <div className="space-y-4">
            <p className="text-slate-700">{item.description}</p>

            <div className="text-xl font-semibold">
              Nu. {item.pricePerDay}{" "}
              <span className="text-slate-500 text-base font-normal">
                / day
              </span>
            </div>

            {item.availableFrom || item.availableTo ? (
              <p className="text-sm text-slate-500">
                Availability:{" "}
                {item.availableFrom ? item.availableFrom.slice(0, 10) : "—"} to{" "}
                {item.availableTo ? item.availableTo.slice(0, 10) : "—"}
              </p>
            ) : null}

            {/* Owner info */}
            <div className="card p-4">
              <h3 className="text-lg font-semibold mb-3">Owner</h3>
              <OwnerBadge owner={item.owner} />
            </div>

            {/* Rental request form */}
            <div className="card p-4">
              <h3 className="text-lg font-semibold mb-3">Request to rent</h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="input"
                  type="date"
                  min={today}
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                />
                <input
                  className="input"
                  type="date"
                  min={minEnd}
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                />

                {!isOwner ? (
                  <button
                    className={`btn ${theme.pill} sm:col-span-2`}
                    onClick={requestRental}
                    disabled={busy || dayCount <= 0}
                    title={dayCount <= 0 ? "Pick valid dates" : "Send Request"}
                  >
                    {busy ? "Sending..." : "Send Request"}
                  </button>
                ) : (
                  <p className="sm:col-span-2 text-sm text-slate-500">
                    You are the owner of this item.
                  </p>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  {dayCount > 0
                    ? `${dayCount} day${dayCount > 1 ? "s" : ""}`
                    : "—"}
                </span>
                <span className="font-medium">
                  {dayCount > 0 ? `Estimated total: Nu. ${priceEstimate}` : ""}
                </span>
              </div>

              {msg && <p className="mt-3 text-sm text-slate-700">{msg}</p>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
