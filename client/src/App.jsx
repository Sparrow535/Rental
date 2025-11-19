import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Browse from "./pages/Browse";
import NewItem from "./pages/NewItem";
import EditItem from "./pages/EditItem";
import ItemDetail from "./pages/ItemDetail";
import MyItems from "./pages/MyItems";
import MyRentals from "./pages/MyRentals";
import IncomingRequests from "./pages/IncomingRequests";
import Profile from "./pages/Profile";

import "./index.css";

// ✅ Local wrapper that waits for AuthContext readiness
function Private({ children }) {
  const { user, ready } = useAuth();

  // While checking the cookie/token from /auth/me, show nothing or a spinner
  if (!ready)
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Checking session...
      </div>
    );

  // If user exists, render the protected page; otherwise redirect to login
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <div className="app-bg min-h-screen">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes */}
            <Route
              path="/new"
              element={
                <Private>
                  <NewItem />
                </Private>
              }
            />
            <Route path="/items/:id" element={<Private><ItemDetail /></Private>} />
            <Route
              path="/items/:id/edit"
              element={
                <Private>
                  <EditItem />
                </Private>
              }
            />
            <Route
              path="/my-items"
              element={
                <Private>
                  <MyItems />
                </Private>
              }
            />
            <Route
              path="/my-rentals"
              element={
                <Private>
                  <MyRentals />
                </Private>
              }
            />
            <Route
              path="/requests"
              element={
                <Private>
                  <IncomingRequests />
                </Private>
              }
            />
            <Route
              path="/profile"
              element={
                <Private>
                  <Profile />
                </Private>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
