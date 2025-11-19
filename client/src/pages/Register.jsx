import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import api from "../api";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^(17|77)\d{6}$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
const otpPattern = /^\d{6}$/;

function validateRegister(form) {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const city = form.city.trim();
  const phone = form.phone.trim();
  const otp = form.otp.trim();

  if (!name) {
    errors.name = "Full name is required";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters";
  }

  if (!email) {
    errors.email = "Email is required";
  } else if (!emailPattern.test(email)) {
    errors.email = "Enter a valid email address";
  }

  if (!form.password) {
    errors.password = "Password is required";
  } else if (!passwordPattern.test(form.password)) {
    errors.password =
      "Password must be 8+ chars and include uppercase, lowercase and a number";
  }
  if (!form.confirmPassword) {
    errors.confirmPassword = "Confirm your password";
  } else if (form.confirmPassword !== form.password) {
    errors.confirmPassword = "Passwords do not match";
  }

  if (!otp) {
    errors.otp = "OTP is required";
  } else if (!otpPattern.test(otp)) {
    errors.otp = "OTP must be 6 digits";
  }

  if (!city) {
    errors.city = "City is required";
  }

  if (!phone) {
    errors.phone = "Phone number is required";
  } else if (!phonePattern.test(phone)) {
    errors.phone = "Phone must start with 17 or 77 and be 8 digits";
  }

  return errors;
}

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    city: "",
    phone: "",
    otp: "",
  });
  const [err, setErr] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState(null);
  const nav = useNavigate();
  const { register } = useAuth();

  function upd(k, v) {
    setForm((s) => {
      const next = { ...s, [k]: v };
      if (k === "email") {
        next.otp = "";
      }
      setErrors(validateRegister(next));
      return next;
    });
    if (k === "email") {
      setOtpFeedback(null);
    }
  }

  function handleBlur(field) {
    setTouched((s) => ({ ...s, [field]: true }));
  }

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

  const passwordChecks = {
    length: form.password.length >= 8,
    upper: /[A-Z]/.test(form.password),
    lower: /[a-z]/.test(form.password),
    number: /\d/.test(form.password),
  };
  const canSendOtp =
    emailPattern.test(form.email.trim()) && !sendingOtp;

  async function requestOtp() {
    setErr("");
    setOtpFeedback(null);
    const email = form.email.trim();
    if (!emailPattern.test(email)) {
      setErrors((s) => ({ ...s, email: "Enter a valid email address" }));
      setTouched((s) => ({ ...s, email: true }));
      return;
    }
    setSendingOtp(true);
    try {
      await api.post("/auth/register/request-otp", { email });
      setOtpFeedback({
        type: "success",
        message: "OTP sent to your email address.",
      });
    } catch (error) {
      const apiErr = error?.response?.data;
      const message =
        apiErr?.message ||
        apiErr?.errors?.[0]?.msg ||
        "Failed to send OTP. Please try again.";
      setOtpFeedback({ type: "error", message });
    } finally {
      setSendingOtp(false);
    }
  }

  // Abstract architectural pattern (same palette, vertical orientation)
  const side =
    "https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?q=80&w=1200&auto=format&fit=crop";
  // clean geometric building pattern, similar contrast to login

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setSubmitted(true);
    const validationErrors = validateRegister(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) {
      return;
    }
    try {
      await register(form);
      nav("/");
    } catch (e) {
      const apiErr = e?.response?.data;
      const message =
        apiErr?.message ||
        apiErr?.errors?.[0]?.msg ||
        "Register failed";
      setErr(message);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join our community marketplace today."
      sideImage={side}
    >
      {err && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      <form onSubmit={onSubmit} className="grid gap-4">
        <div>
          <input
            className={inputClasses("name")}
            placeholder="Full name"
            value={form.name}
            onChange={(e) => upd("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            autoComplete="name"
          />
          {renderError("name")}
        </div>
        <div>
          <input
            className={inputClasses("email")}
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => upd("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            autoComplete="email"
          />
          {renderError("email")}
        </div>
        <div>
          <input
            className={inputClasses("password")}
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => upd("password", e.target.value)}
            onBlur={() => handleBlur("password")}
            autoComplete="new-password"
          />
          {renderError("password")}
          <div className="mt-2 space-y-1 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
            {[
              { key: "length", label: "At least 8 characters" },
              { key: "upper", label: "Contains an uppercase letter" },
              { key: "lower", label: "Contains a lowercase letter" },
              { key: "number", label: "Contains a number" },
            ].map(({ key, label }) => (
              <div key={key} className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    passwordChecks[key] ? "bg-green-500" : "bg-gray-300"
                  }`}
                />
                <span
                  className={
                    passwordChecks[key] ? "text-green-600" : "text-gray-500"
                  }
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <input
            className={inputClasses("confirmPassword")}
            placeholder="Confirm password"
            type="password"
            value={form.confirmPassword}
            onChange={(e) => upd("confirmPassword", e.target.value)}
            onBlur={() => handleBlur("confirmPassword")}
            autoComplete="new-password"
          />
          {renderError("confirmPassword")}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <input
              className={inputClasses("city")}
              placeholder="City"
              value={form.city}
              onChange={(e) => upd("city", e.target.value)}
              onBlur={() => handleBlur("city")}
            />
            {renderError("city")}
          </div>
          <div>
            <input
              className={inputClasses("phone")}
              placeholder="Phone"
              type="tel"
              value={form.phone}
              onChange={(e) => upd("phone", e.target.value)}
              onBlur={() => handleBlur("phone")}
              autoComplete="tel"
              maxLength={8}
            />
            {renderError("phone")}
          </div>
        </div>
        <div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className={inputClasses("otp")}
              placeholder="Enter OTP"
              value={form.otp}
              onChange={(e) => upd("otp", e.target.value)}
              onBlur={() => handleBlur("otp")}
              autoComplete="one-time-code"
              inputMode="numeric"
              maxLength={6}
              pattern="\\d{6}"
            />
            <button
              type="button"
              disabled={!canSendOtp}
              onClick={requestOtp}
              className="btn whitespace-nowrap px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sendingOtp ? "Sending..." : "Send OTP"}
            </button>
          </div>
          {renderError("otp")}
          {otpFeedback && (
            <p
              className={`text-sm ${
                otpFeedback.type === "success"
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {otpFeedback.message}
            </p>
          )}
        </div>
        <button className="btn w-full py-2">Register</button>
      </form>
    </AuthLayout>
  );
}
