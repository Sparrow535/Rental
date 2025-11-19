import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import { CATEGORIES } from "../constants";

export default function EditItem() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [existing, setExisting] = useState([]); // string paths from server
  const [files, setFiles] = useState([]); // new File[]
  const [coverIdx, setCoverIdx] = useState(0); // index in combined [existing..., files...]
  const [msg, setMsg] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    (async () => {
      const { data } = await api.get(`/items/${id}`);
      setForm({
        title: data.item.title || "",
        description: data.item.description || "",
        category: data.item.category || "",
        pricePerDay: data.item.pricePerDay ?? "",
        deposit: data.item.deposit ?? "",
        city: data.item.city || "",
        availableFrom: data.item.availableFrom
          ? data.item.availableFrom.slice(0, 10)
          : "",
        availableTo: data.item.availableTo
          ? data.item.availableTo.slice(0, 10)
          : "",
      });
      setExisting(data.item.images || []);
      setCoverIdx(
        Number.isInteger(data.item.coverIndex) ? data.item.coverIndex : 0
      );
    })();
  }, [id]);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const minEndDate = form?.availableFrom || today;

  function upd(k, v) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  function validate() {
    const e = {};
    if (!form.title?.trim()) e.title = "Title is required";
    if (!form.description?.trim()) e.description = "Description is required";
    if (!form.category) e.category = "Pick a category";
    const price = Number(form.pricePerDay);
    if (Number.isNaN(price) || price <= 0)
      e.pricePerDay = "Enter daily price (> 0)";
    if (
      form.deposit !== "" &&
      (Number.isNaN(Number(form.deposit)) || Number(form.deposit) < 0)
    )
      e.deposit = "Deposit must be ≥ 0";
    if (!form.city?.trim()) e.city = "City is required";
    if (
      form.availableFrom &&
      form.availableTo &&
      new Date(form.availableTo) < new Date(form.availableFrom)
    )
      e.availableTo = "End date must be after start date";
    const total = existing.length + files.length;
    if (total === 0) e.images = "Add at least 1 photo";
    if (coverIdx < 0 || coverIdx >= total) e.coverIdx = "Pick a cover photo";
    return e;
  }

  function onPickFiles(list) {
    const imgs = [...list].filter((f) => f.type.startsWith("image/"));
    const next = [...files, ...imgs].slice(0, 10);
    setFiles(next);
    const total = existing.length + next.length;
    if (coverIdx >= total) setCoverIdx(0);
  }
  function onDrop(e) {
    e.preventDefault();
    onPickFiles(e.dataTransfer.files);
  }

  function removeExisting(p) {
    const idx = existing.indexOf(p);
    if (idx === -1) return;
    const next = existing.filter((x) => x !== p);
    setExisting(next);
    if (idx === coverIdx) setCoverIdx(0);
    else if (idx < coverIdx) setCoverIdx((c) => Math.max(0, c - 1));
  }
  function removeNew(i) {
    const next = files.filter((_, idx) => idx !== i);
    setFiles(next);
    const idx = existing.length + i;
    if (idx === coverIdx) setCoverIdx(0);
    else if (idx < coverIdx) setCoverIdx((c) => Math.max(0, c - 1));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    const eMap = validate();
    setErrors(eMap);
    if (Object.keys(eMap).length) return;

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, v);
    });
    fd.append("keepImages", JSON.stringify(existing)); // keep these paths
    for (const f of files) fd.append("images", f);
    fd.append("coverIndex", String(coverIdx));

    try {
      await api.put(`/items/${id}`, fd);
      setMsg("✅ Updated!");
      // Optionally refetch to sync new server paths/indices
    } catch (err) {
      setMsg(err?.response?.data?.message || "Update failed");
    }
  }

  if (!form) return <div className="container py-10">Loading...</div>;

  const total = existing.length + files.length;

  return (
    <div>
      <div className="bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="container section-narrow">
          <h2 className="text-2xl font-semibold text-white">Edit item</h2>
        </div>
      </div>

      <div className="container section">
        <div className="mx-auto w-full max-w-2xl card p-6">
          <form onSubmit={onSubmit} className="grid gap-4">
            {/* Title */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">Title</label>
              <input
                className="input"
                value={form.title}
                onChange={(e) => upd("title", e.target.value)}
              />
              {errors.title && (
                <p className="text-sm text-red-600 mt-1">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Description
              </label>
              <textarea
                className="textarea"
                rows="5"
                value={form.description}
                onChange={(e) => upd("description", e.target.value)}
              />
              {errors.description && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Category + City */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  Category
                </label>
                <select
                  className="input"
                  value={form.category}
                  onChange={(e) => upd("category", e.target.value)}
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="text-sm text-red-600 mt-1">{errors.category}</p>
                )}
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  City
                </label>
                <input
                  className="input"
                  value={form.city}
                  onChange={(e) => upd("city", e.target.value)}
                />
                {errors.city && (
                  <p className="text-sm text-red-600 mt-1">{errors.city}</p>
                )}
              </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  Price per day
                </label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.pricePerDay}
                  onChange={(e) => upd("pricePerDay", e.target.value)}
                />
                {errors.pricePerDay && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.pricePerDay}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  Security deposit (optional)
                </label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.deposit}
                  onChange={(e) => upd("deposit", e.target.value)}
                />
                {errors.deposit && (
                  <p className="text-sm text-red-600 mt-1">{errors.deposit}</p>
                )}
              </div>
            </div>

            {/* Availability window */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Availability window (optional)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <span className="text-xs text-slate-500">Available from</span>
                  <input
                    className="input"
                    type="date"
                    min={today}
                    value={form.availableFrom}
                    onChange={(e) => upd("availableFrom", e.target.value)}
                  />
                </div>
                <div>
                  <span className="text-xs text-slate-500">Available to</span>
                  <input
                    className="input"
                    type="date"
                    min={minEndDate}
                    value={form.availableTo}
                    onChange={(e) => upd("availableTo", e.target.value)}
                  />
                  {errors.availableTo && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.availableTo}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Existing photos */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Existing photos
              </label>
              {existing.length === 0 && (
                <p className="text-sm text-slate-500">No existing photos.</p>
              )}
              {existing.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {existing.map((p, i) => (
                    <div
                      key={p}
                      className={`relative aspect-[4/3] overflow-hidden rounded-lg border ${
                        coverIdx === i ? "ring-2 ring-brand-500" : ""
                      }`}
                    >
                      <img
                        src={`http://localhost:5000${p}`}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute left-1 top-1 flex gap-1">
                        <button
                          type="button"
                          className="rounded bg-white/90 px-2 py-1 text-xs shadow"
                          onClick={() => setCoverIdx(i)}
                        >
                          {coverIdx === i ? "Cover ✓" : "Set cover"}
                        </button>
                        <button
                          type="button"
                          className="rounded bg-white/90 px-2 py-1 text-xs shadow"
                          onClick={() => removeExisting(p)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add new photos */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Add photos
              </label>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                className="card p-4 border-dashed border-2 border-slate-300 text-center"
              >
                <p className="text-slate-600">
                  Drag & drop images here, or{" "}
                  <label className="text-brand-700 underline cursor-pointer">
                    browse
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      multiple
                      onChange={(e) => onPickFiles(e.target.files)}
                    />
                  </label>
                </p>
                {files.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    {files.map((f, i) => {
                      const idx = existing.length + i; // combined index for cover
                      return (
                        <div
                          key={i}
                          className={`relative aspect-[4/3] overflow-hidden rounded-lg border ${
                            coverIdx === idx ? "ring-2 ring-brand-500" : ""
                          }`}
                        >
                          <img
                            src={URL.createObjectURL(f)}
                            alt={f.name}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute left-1 top-1 flex gap-1">
                            <button
                              type="button"
                              className="rounded bg-white/90 px-2 py-1 text-xs shadow"
                              onClick={() => setCoverIdx(idx)}
                            >
                              {coverIdx === idx ? "Cover ✓" : "Set cover"}
                            </button>
                            <button
                              type="button"
                              className="rounded bg-white/90 px-2 py-1 text-xs shadow"
                              onClick={() => removeNew(i)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              {(errors.images || errors.coverIdx) && (
                <p className="text-sm text-red-600 mt-2">
                  {errors.images || errors.coverIdx}
                </p>
              )}
              <p className="mt-1 text-xs text-slate-500">
                Cover photo is highlighted; click “Set cover” to change it.
              </p>
            </div>

            <button className="btn">Save</button>
            {msg && <p className="mt-3 text-sm text-slate-700">{msg}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
