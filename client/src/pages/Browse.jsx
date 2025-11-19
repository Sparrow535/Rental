import { useEffect, useState } from "react";
import api from "../api";
import ItemCard from "../components/ItemCard";
import { CATEGORIES } from "../constants";

export default function Browse() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function load() {
    const params = {};
    if (q) params.q = q;
    if (category) params.category = category;
    if (city) params.city = city;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    const { data } = await api.get("/items", { params });
    setItems(data.items);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <div className="bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="container section-narrow">
          <h2 className="text-2xl font-semibold text-white">Browse items</h2>
          <p className="text-slate-300">
            Search by keywords, category, city, price, or availability window.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="card p-4 mb-6">
            <div className="grid gap-3 md:grid-cols-6">
              {/* Keyword */}
              <input
                className="input md:col-span-2"
                placeholder="Search keyword"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />

              {/* Category dropdown */}
              <select
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {/* City */}
              <input
                className="input"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />

              {/* Price range */}
              <input
                className="input"
                type="number"
                min="0"
                placeholder="Min price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                className="input"
                type="number"
                min="0"
                placeholder="Max price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            {/* Availability window */}
            <div className="grid gap-3 sm:grid-cols-2 mt-3">
              <input
                className="input"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="Available from"
              />
              <input
                className="input"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="Available to"
              />
            </div>

            <div className="mt-3 flex gap-2 justify-end">
              <button
                className="btn-outline"
                onClick={() => {
                  setQ("");
                  setCategory("");
                  setCity("");
                  setMinPrice("");
                  setMaxPrice("");
                  setStartDate("");
                  setEndDate("");
                  setTimeout(load, 0);
                }}
              >
                Reset
              </button>
              <button className="btn" onClick={load}>
                Search
              </button>
            </div>
          </div>

          <div className="grid-cards">
            {items.map((it) => (
              <ItemCard key={it._id} item={it} />
            ))}
          </div>

          {items.length === 0 && (
            <div className="mt-6 card p-6 text-slate-600">
              No results—try changing filters or clearing the date window.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
