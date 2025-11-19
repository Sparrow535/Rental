import { useMemo, useState } from "react";
import api from "../api";
import { CATEGORIES } from "../constants";

export default function NewItem() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    pricePerDay: "",
    deposit: "",
    city: "",
    availableFrom: "",
    availableTo: "",
  });
  const [files, setFiles] = useState([]); // File[]
  const [coverIdx, setCoverIdx] = useState(0); // which File is cover
  const [msg, setMsg] = useState("");
  const [errors, setErrors] = useState({});

  function upd(k, v) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const minEndDate = form.availableFrom || today;

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (!form.category) e.category = "Pick a category";
    const price = Number(form.pricePerDay);
    if (Number.isNaN(price) || price <= 0)
      e.pricePerDay = "Enter daily price (> 0)";
    if (
      form.deposit !== "" &&
      (Number.isNaN(Number(form.deposit)) || Number(form.deposit) < 0)
    )
      e.deposit = "Deposit must be ≥ 0";
    if (!form.city.trim()) e.city = "City is required";
    if (
      form.availableFrom &&
      form.availableTo &&
      new Date(form.availableTo) < new Date(form.availableFrom)
    )
      e.availableTo = "End date must be after start date";
    if (files.length === 0) e.images = "Add at least 1 photo";
    if (coverIdx < 0 || coverIdx >= files.length)
      e.coverIdx = "Pick a cover photo";
    return e;
  }

  function onPickFiles(list) {
    const imgs = [...list].filter((f) => f.type.startsWith("image/"));
    const next = [...files, ...imgs].slice(0, 10);
    setFiles(next);
    if (next.length && coverIdx >= next.length) setCoverIdx(0);
  }
  function onDrop(e) {
    e.preventDefault();
    onPickFiles(e.dataTransfer.files);
  }
  function removeNew(idx) {
    const next = files.filter((_, i) => i !== idx);
    setFiles(next);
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
      if (v !== undefined && v !== null && v !== "") fd.append(k, v);
    });
    for (const f of files) fd.append("images", f);
    fd.append("coverIndex", String(coverIdx));

    try {
      await api.post("/items", fd);
      setMsg("✅ Item created!");
      setForm({
        title: "",
        description: "",
        category: "",
        pricePerDay: "",
        deposit: "",
        city: "",
        availableFrom: "",
        availableTo: "",
      });
      setFiles([]);
      setCoverIdx(0);
      setErrors({});
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to create item");
    }
  }

  return (
    <div className="container py-10">
      <div className="mx-auto w-full max-w-2xl card p-6">
        <h2 className="text-2xl font-semibold">List a new item</h2>
        <p className="text-sm text-slate-600">
          Availability dates help renters know when this item can be booked.
        </p>

        <form onSubmit={onSubmit} className="mt-6 grid gap-4">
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
              placeholder="Key features, condition, what's included..."
            />
            {errors.description && (
              <p className="text-sm text-red-600 mt-1">{errors.description}</p>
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
              <label className="block text-sm text-slate-600 mb-1">City</label>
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
                placeholder="e.g., 25"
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
                placeholder="e.g., 100"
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
            <p className="mt-1 text-xs text-slate-500">
              Tip: Leave blank if the item is generally available; you can
              manage bookings later.
            </p>
          </div>

          {/* Photos with cover selection */}
          <div>
            <label className="block text-sm text-slate-600 mb-1">
              Photos (choose a cover)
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
              {errors.images && (
                <p className="text-sm text-red-600 mt-2">{errors.images}</p>
              )}

              {files.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {files.map((f, idx) => (
                    <div
                      key={idx}
                      className={`relative aspect-[4/3] overflow-hidden rounded-lg border ${
                        idx === coverIdx ? "ring-2 ring-brand-500" : ""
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
                          {idx === coverIdx ? "Cover ✓" : "Set cover"}
                        </button>
                        <button
                          type="button"
                          className="rounded bg-white/90 px-2 py-1 text-xs shadow"
                          onClick={() => removeNew(idx)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Up to 10 images; first or selected becomes the cover.
            </p>
          </div>

          <button className="btn">Create</button>
          {msg && <p className="mt-3 text-sm text-slate-700">{msg}</p>}
        </form>
      </div>
    </div>
  );
}
