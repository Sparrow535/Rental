import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function Profile() {
  const { user, refreshMe } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", city: "", bio: "" });
  const [avatarFile, setAvatarFile] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: user.phone || "",
        city: user.city || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  if (!user) return <div className="container py-10">Please log in.</div>;

  const avatarSrc = user.avatarUrl
    ? `http://localhost:5000${user.avatarUrl}`
    : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
        user.name || user.email || "U"
      )}`;

  function upd(k, v) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  async function save(e) {
    e.preventDefault();
    setMsg("");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v ?? ""));
    if (avatarFile) fd.append("avatar", avatarFile);
    try {
      const { data } = await api.put("/auth/me", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMsg("Saved!");
      await refreshMe();
      setAvatarFile(null);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to save");
    }
  }

  return (
    <div>
      <div className="bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="container section-narrow">
          <h2 className="text-2xl font-semibold text-white">Profile</h2>
        </div>
      </div>

      <div className="container section">
        <div className="mx-auto max-w-2xl grid gap-6 md:grid-cols-[200px_1fr]">
          {/* Avatar card */}
          <div className="card p-4 text-center">
            <img
              src={avatarSrc}
              alt="Avatar"
              className="mx-auto h-40 w-40 rounded-full object-cover border"
            />
            <label className="mt-3 inline-block cursor-pointer text-sm text-brand-700 underline">
              Change avatar
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
              />
            </label>
            {avatarFile && (
              <p className="mt-2 text-xs text-slate-500">{avatarFile.name}</p>
            )}
          </div>

          {/* Details form */}
          <form className="card p-6 space-y-3" onSubmit={save}>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => upd("name", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  Phone
                </label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(e) => upd("phone", e.target.value)}
                />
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
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Bio</label>
              <textarea
                className="textarea"
                rows="4"
                value={form.bio}
                onChange={(e) => upd("bio", e.target.value)}
              />
            </div>
            <button className="btn">Save</button>
            {msg && <p className="text-sm text-slate-700">{msg}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
