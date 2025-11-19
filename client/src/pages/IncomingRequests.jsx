import { useEffect, useState } from "react";
import api from "../api";
import OwnerBadge from "../components/OwnerBadge";

function Card({ r, refresh }) {
  const idx = Number.isInteger(r.item?.coverIndex) ? r.item.coverIndex : 0;
  const src = r.item?.images?.[idx]
    ? `http://localhost:5000${r.item.images[idx]}`
    : "https://picsum.photos/640/480";

  const dates = `${r.startDate.slice(0, 10)} → ${r.endDate.slice(0, 10)}`;

  async function decide(action) {
    await api.patch(`/rentals/${r._id}/status`, { action });
    refresh();
  }

  return (
    <div className="card overflow-hidden hover:shadow-md transition">
      <div className="grid gap-0 sm:grid-cols-[220px_1fr]">
        <img
          className="h-full w-full object-cover"
          src={src}
          alt={r.item?.title}
        />
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">
                {r.item?.title || "Item"}
              </h3>
              <p className="text-sm text-slate-600">{dates}</p>
            </div>
            <span
              className={`badge ${
                r.status === "APPROVED"
                  ? "bg-green-100 text-green-700"
                  : r.status === "REJECTED"
                  ? "bg-red-100 text-red-700"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {r.status}
            </span>
          </div>

          {/* NEW: Renter info badge */}
          <div className="border-t border-slate-200 pt-3">
            <p className="text-sm font-medium text-slate-700 mb-1">Renter</p>
            <OwnerBadge owner={r.renter} compact />
          </div>

          <p className="text-sm text-slate-600">
            {r.days} day{r.days > 1 ? "s" : ""} • Nu. {r.pricePerDay}/day
          </p>

          {r.status === "PENDING" ? (
            <div className="flex gap-2">
              <button
                className="btn bg-green-600 hover:bg-green-700 text-white"
                onClick={() => decide("APPROVE")}
              >
                Approve
              </button>
              <button
                className="btn-outline border-red-500 text-red-600 hover:bg-red-50"
                onClick={() => decide("REJECT")}
              >
                Reject
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function IncomingRequests() {
  const [list, setList] = useState([]);

  async function load() {
    const { data } = await api.get("/rentals/incoming");
    setList(data.rentals || []);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <div className="bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="container section-narrow">
          <h2 className="text-2xl font-semibold text-white">
            Incoming Requests
          </h2>
        </div>
      </div>

      <div className="container section space-y-4">
        {list.map((r) => (
          <Card key={r._id} r={r} refresh={load} />
        ))}
        {list.length === 0 && (
          <div className="card p-6 text-slate-600">No requests yet.</div>
        )}
      </div>
    </div>
  );
}
