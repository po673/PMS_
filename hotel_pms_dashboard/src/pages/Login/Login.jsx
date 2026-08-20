import { useState } from "react";
import {
  Hotel,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Building2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import "./Login.css";

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [hotelCode, setHotelCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [activeTab, setActiveTab] = useState("admin");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!username.trim() || !password.trim()) {
      setErrorMsg("Please enter both username and password.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim(),
          hotel_code: hotelCode.trim() || undefined,
        }),
      });

      const data = await response.json();
      setIsLoading(false);

      if (response.ok && data.status === "success") {
        setSuccessMsg("Authentication successful! Redirecting to Dashboard...");
        setTimeout(() => {
          onLoginSuccess?.(data.hotel || { username, hotelCode });
        }, 1200);
      } else {
        setErrorMsg(data.message || "Invalid credentials! Check your username, password, and hotel code.");
      }
    } catch (err) {
      setIsLoading(false);
      setErrorMsg("Unable to connect to backend server. Make sure Django server is running.");
    }
  };

  return (
    <div className="login-wrapper">
      {/* Background Decorative Blur Orbs */}
      <div className="login-orb login-orb--1" />
      <div className="login-orb login-orb--2" />
      <div className="login-orb login-orb--3" />

      <div className="login-container">
        {/* LEFT HERO / BRAND PANEL */}
        <div className="login-hero">
          <div className="login-hero__overlay" />
          <div className="login-hero__content">
            <div className="login-brand">
              <div className="login-brand__logo">
                <Building2 size={28} className="login-brand__icon" />
              </div>
              <div className="login-brand__text">
                <span className="login-brand__name">LuxPms</span>
                <span className="login-brand__tag">Enterprise Edition</span>
              </div>
            </div>

            <div className="login-hero__body">
              <div className="login-badge">
                <Sparkles size={14} /> Next-Gen Property Management
              </div>
              <h1>Welcome to Your Hotel Control Center</h1>
              <p>
                Manage reservations, guest check-ins, room inventory, billing & staff operations seamlessly in real-time.
              </p>

              <div className="login-features">
                <div className="login-feature-item">
                  <CheckCircle2 size={18} className="login-feature-icon" />
                  <span>Real-time Multi-Property Sync</span>
                </div>
                <div className="login-feature-item">
                  <CheckCircle2 size={18} className="login-feature-icon" />
                  <span>Instant Guest Check-In & Folio Billing</span>
                </div>
                <div className="login-feature-item">
                  <CheckCircle2 size={18} className="login-feature-icon" />
                  <span>Automated Financial Reports & Analytics</span>
                </div>
              </div>
            </div>

            <div className="login-hero__footer">
              <span>Need Assistance? Contact Support at support@luxpms.com</span>
            </div>
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="login-form-card">
          <div className="login-header">
            <h2>Sign In to Portal</h2>
            <p>Enter your account details to access your hotel PMS dashboard.</p>
          </div>

          {/* User Type Switcher */}
          <div className="login-tabs">
            <button
              type="button"
              className={`login-tab ${activeTab === "admin" ? "login-tab--active" : ""}`}
              onClick={() => setActiveTab("admin")}
            >
              <ShieldCheck size={16} /> Hotel Manager / Admin
            </button>
            <button
              type="button"
              className={`login-tab ${activeTab === "staff" ? "login-tab--active" : ""}`}
              onClick={() => setActiveTab("staff")}
            >
              <User size={16} /> Desk Staff / Operations
            </button>
          </div>

          {errorMsg && (
            <div className="login-alert login-alert--error">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="login-alert login-alert--success">
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">



            <div className="login-field">
              <label htmlFor="username">
                {activeTab === "admin" ? "Admin Username" : "Staff ID / Username"} <span>*</span>
              </label>
              <div className="login-input-wrapper">
                <User size={18} className="login-input-icon" />
                <input
                  id="username"
                  type="text"
                  placeholder={activeTab === "admin" ? "Enter admin username" : "Enter staff username"}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <div className="login-field__header">
                <label htmlFor="password">
                  Password <span>*</span>
                </label>
                <a href="#forgot" onClick={(e) => e.preventDefault()} className="login-forgot-link">
                  Forgot Password?
                </a>
              </div>
              <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="login-remember">
              <label className="login-checkbox">
                <input type="checkbox" defaultChecked />
                <span>Keep me signed in on this device</span>
              </label>
            </div>

            <button type="submit" className="login-submit-btn" disabled={isLoading}>
              {isLoading ? (
                <span className="login-spinner" />
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>
              Protected by Enterprise 256-bit Encryption • PMS v2.4.0
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}