import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);

  const linkBase =
    "relative px-2 py-1 text-slate-200 hover:text-white transition";
  const active = ({ isActive }) =>
    isActive
      ? `${linkBase} after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-0.5 after:bg-white/90`
      : linkBase;

  async function handleLogoutConfirm() {
    await logout();
    setShowConfirm(false);
    navigate("/login");
  }

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-gradient-to-b from-slate-900 to-slate-800">
        <nav className="container flex h-14 items-center gap-4">
          <Link to="/" className="text-white font-semibold tracking-tight">
            P2P Rentals
          </Link>

          <div className="ml-auto flex items-center gap-4">
            <NavLink to="/browse" className={active}>
              Browse
            </NavLink>
            {user && (
              <>
                <NavLink to="/new" className={active}>
                  List Item
                </NavLink>
                <NavLink to="/my-items" className={active}>
                  My Items
                </NavLink>
                <NavLink to="/my-rentals" className={active}>
                  My Rentals
                </NavLink>
                <NavLink to="/requests" className={active}>
                  Requests
                </NavLink>
              </>
            )}

            {!user ? (
              <>
                <Link to="/login" className="btn-outline-light">
                  Login
                </Link>
                <Link to="/register" className="btn">
                  Register
                </Link>
              </>
            ) : (
              <>
                <NavLink to="/profile" className="badge">
                  {user.name}
                </NavLink>
                <button
                  className="btn bg-red-600 hover:bg-red-700"
                  onClick={() => setShowConfirm(true)}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* ✅ Logout confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-200">
          <div className="bg-white rounded-lg shadow-lg p-6 w-[90%] max-w-sm text-center transform transition-all duration-200 scale-100">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">
              Confirm Logout
            </h2>
            <p className="text-slate-600 mb-5">
              Are you sure you want to log out?
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded bg-slate-200 hover:bg-slate-300 text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleLogoutConfirm}
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
