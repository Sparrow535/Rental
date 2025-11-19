import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLogin({ email, password }) {
  const errors = {};
  const emailValue = email.trim();

  if (!emailValue) {
    errors.email = "Email is required";
  } else if (!emailPattern.test(emailValue)) {
    errors.email = "Enter a valid email address";
  }

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }

  return errors;
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const nav = useNavigate();
  const { login } = useAuth();

  const showError = (field) =>
    Boolean(errors[field] && (submitted || touched[field]));

  const inputClasses = (field) =>
    ["input w-full", showError(field) && "border-red-500 focus:ring-red-500"]
      .filter(Boolean)
      .join(" ");

  const renderError = (field) =>
    showError(field) ? (
      <p className="text-sm text-red-600">{errors[field]}</p>
    ) : null;

  function handleBlur(field) {
    setTouched((s) => ({ ...s, [field]: true }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setSubmitted(true);
    const validationErrors = validateLogin({ email, password });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) {
      return;
    }
    try {
      await login(email, password);
      nav("/");
    } catch (e) {
      const apiErr = e?.response?.data;
      const message =
        apiErr?.message || apiErr?.errors?.[0]?.msg || "Login failed";
      setErr(message);
    }
  }

  // Clean geometric/architecture image (neutral tones, vertical ratio)
  const side =
    "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?q=80&w=1200&auto=format&fit=crop";
  // abstract glass building with sky reflection

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Login to continue exploring the marketplace."
      sideImage={side}
    >
      {err && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <input
          className={inputClasses("email")}
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors(
              validateLogin({ email: e.target.value, password })
            );
          }}
          onBlur={() => handleBlur("email")}
          autoComplete="email"
        />
        {renderError("email")}
        <input
          className={inputClasses("password")}
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors(
              validateLogin({ email, password: e.target.value })
            );
          }}
          onBlur={() => handleBlur("password")}
          autoComplete="current-password"
        />
        {renderError("password")}
        <button className="btn w-full py-2">Login</button>
      </form>
    </AuthLayout>
  );
}
