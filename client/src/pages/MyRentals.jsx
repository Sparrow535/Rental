import { useEffect, useState } from "react";
import api from "../api";

function Card({ r }) {
  const idx = Number.isInteger(r.item?.coverIndex) ? r.item.coverIndex : 0;
  const src = r.item?.images?.[idx]
    ? `http://localhost:5000${r.item.images[idx]}`
    : "https://picsum.photos/640/480";

  const dates = `${r.startDate.slice(0, 10)} → ${r.endDate.slice(0, 10)}`;

  async function cancel() {
    if (!confirm("Cancel this request?")) return;
    await api.patch(`/rentals/${r._id}/status`, { action: "CANCEL" });
    window.location.reload();
  }

  return (
    <div className="card overflow-hidden">
      <div className="grid gap-0 sm:grid-cols-[220px_1fr]">
        <img className="h-full w-full object-cover" src={src} alt="" />
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">
                {r.item?.title || "Item"}
              </h3>
              <p className="text-sm text-slate-600">{dates}</p>
            </div>
            <span className="badge bg-slate-100 text-slate-700">
              {r.status}
            </span>
          </div>
          <p className="text-sm text-slate-600">
            {r.days} day{r.days > 1 ? "s" : ""} • Nu. {r.pricePerDay}/day
          </p>
          {r.status === "PENDING" || r.status === "APPROVED" ? (
            <div>
              <button className="btn-outline" onClick={cancel}>
                Cancel
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function MyRentals() {
  const [list, setList] = useState([]);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/rentals/mine");
      setList(data.rentals || []);
    })();
  }, []);

  return (
    <div>
      <div className="bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="container section-narrow">
          <h2 className="text-2xl font-semibold text-white">My Rentals</h2>
        </div>
      </div>

      <div className="container section space-y-4">
        {list.map((r) => (
          <Card key={r._id} r={r} />
        ))}
        {list.length === 0 && (
          <div className="card p-6 text-slate-600">No rentals yet.</div>
        )}
      </div>
    </div>
  );
}
