import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { getTheme } from "../theme";

function MyItemCard({ it, onDelete }) {
  const idx = Number.isInteger(it.coverIndex) ? it.coverIndex : 0;
  const src = it.images?.[idx]
    ? `http://localhost:5000${it.images[idx]}`
    : "https://picsum.photos/640/480";

  const theme = getTheme(it.category);

  return (
    <div className="card overflow-hidden hover:shadow-md transition">
      <div className="relative aspect-[4/3] bg-slate-100">
        <img src={src} alt={it.title} className="h-full w-full object-cover" />
        <span className={`absolute left-3 top-3 badge ${theme.badge}`}>
          {it.category || "General"}
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-900 line-clamp-1">
              {it.title}
            </h3>
            <p className="text-sm text-slate-600 line-clamp-2 mt-1">
              {it.description}
            </p>
            <p className="text-sm text-slate-600 mt-2">
              {it.city || "—"} •{" "}
              <span className="font-medium">Nu. {it.pricePerDay}</span>/day
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <Link className={`btn ${theme.pill}`} to={`/items/${it._id}`}>
            View
          </Link>
          <Link className="btn-outline" to={`/items/${it._id}/edit`}>
            Edit
          </Link>
          <button
            className="btn-outline text-red-600"
            onClick={() => onDelete(it)}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MyItems() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null); // item pending deletion

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/items/mine/list");
      setItems(data.items);
    })();
  }, []);

  async function confirmDelete() {
    if (!selectedItem) return;
    try {
      await api.delete(`/items/${selectedItem._id}`);
      setItems((s) => s.filter((i) => i._id !== selectedItem._id));
      setSelectedItem(null);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <>
      <div className="bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="container section-narrow">
          <h2 className="text-2xl font-semibold text-white">My items</h2>
        </div>
      </div>

      <div className="container section">
        <div className="grid-cards">
          {items.map((it) => (
            <MyItemCard key={it._id} it={it} onDelete={setSelectedItem} />
          ))}
        </div>

        {items.length === 0 && (
          <div className="card p-6 mt-4 text-slate-600">
            No items yet.{" "}
            <Link className="text-brand-700 underline" to="/new">
              List your first item
            </Link>
            .
          </div>
        )}
      </div>

      {/* ✅ Delete confirmation modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-lg p-6 w-[90%] max-w-sm text-center">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">
              Delete Item
            </h2>
            <p className="text-slate-600 mb-5">
              Are you sure you want to delete{" "}
              <span className="font-medium">{selectedItem.title}</span>?
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded bg-slate-200 hover:bg-slate-300 text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
