
import React, { useState } from "react";
import "./Login.css";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");

    } catch (error) {
      console.error("Login error:", error);
      setMessage("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* LEFT SECTION */}

      <section className="login-left">

        <div className="login-brand">
          <div className="brand-drop">♡</div>

          <div className="brand-content">
            <h2>Sweety <span>♡</span></h2>
            <p>Blood Glucose Tracker</p>
          </div>
        </div>

        <div className="decor-heart heart-one">♡</div>
        <div className="decor-heart heart-two">♡</div>
        <div className="decor-heart heart-three">♡</div>

        <div className="login-hero">

          <h1>
            "Track Your Glucose,
            <br />
            Take Control of Your Health."
          </h1>

          <div className="hero-content">

            {/* GLUCOSE METER */}

            <div className="health-illustration">

              <div className="meter-device">

                <div className="meter-screen">
                  <span className="meter-face-heart">♥</span>
                  <div className="meter-value">120</div>
                  <div className="meter-unit">mg/dL</div>
                </div>

                <div className="meter-bottom">
                  ♥ Your health matters
                </div>

              </div>

            </div>

            {/* FEATURES */}

            <div className="login-benefits">

              <div className="benefit-item">
                <div className="benefit-icon">▥</div>
                <p>Track<br />Readings</p>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">▤</div>
                <p>View<br />Reports</p>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">♥</div>
                <p>Stay<br />Healthy</p>
              </div>

            </div>

          </div>

        </div>

        <div className="login-left-footer">
          Healthy You...<br />
          Happy You ♡
        </div>

      </section>

      {/* RIGHT SECTION */}

      <section className="login-right">

        <div className="login-card">

          <div className="card-decoration">♡</div>

          <div className="login-card-logo">♥</div>

          <div className="login-heading">

            <h1>Welcome Back!</h1>

            <p>
              Login to continue your health journey
            </p>

            <div className="heading-decoration">
              ━━━━━ ♥ ━━━━━
            </div>

          </div>

          <form onSubmit={handleLogin}>

            <div className="form-group">

              <div className="input-wrapper">
                <span className="input-icon">✉</span>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

            </div>

            <div className="form-group">

              <div className="input-wrapper">
                <span className="input-icon">♙</span>

                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

            </div>

            <div className="login-options">

              <label className="remember-label">
                <input type="checkbox" />
                Remember Me
              </label>

              <Link
                to="/forgot-password"
                className="forgot-password"
              >
                Forgot Password?
              </Link>

            </div>

            {message && (
              <div className="login-message">
                {message}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "➜  Login"}
            </button>

          </form>

          <div className="login-divider">
            <span>or continue with</span>
          </div>

          <p className="register-text">
            Don't have an account?{" "}
            <Link to="/register">
              Register here ❯
            </Link>
          </p>

          <div className="login-security">
            ♥ Your health journey, safely tracked.
          </div>

        </div>

      </section>

    </div>
  );
}

export default Login;
