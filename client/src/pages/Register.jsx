
import axios from "axios";
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          name,
          email,
          password
        }
      );

      alert(response.data.message);
      navigate("/login");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      {/* LEFT SECTION */}

      <div className="register-left">

        <div className="register-brand">
          <div className="register-brand-icon">♡</div>

          <div>
            <h1>Sweety <span>♡</span></h1>
            <p>Blood Glucose Tracker</p>
          </div>
        </div>

        <div className="register-content">

          <div className="register-heading">
            <h2>"Your Health, Your Journey."</h2>
            <h3>Start Taking Control of Your Health.</h3>
          </div>

          <div className="register-visual">

            <div className="glucose-decoration heart-one">♡</div>
            <div className="glucose-decoration heart-two">♡</div>

            <div className="glucose-meter">
              <div className="meter-inner">

                <span className="meter-heart">♥</span>

                <h1>120</h1>
                <h3>mg/dL</h3>

                <p>Your health matters</p>

              </div>
            </div>

          </div>

          <div className="register-features">

            <div className="register-feature">
              <span>▤</span>
              Track Readings
            </div>

            <div className="register-feature">
              <span>▤</span>
              View Reports
            </div>

            <div className="register-feature">
              <span>♥</span>
              Stay Healthy
            </div>

          </div>

        </div>

        <div className="register-left-footer">
          <span>Stay Healthy ♡</span>
        </div>

      </div>

      {/* RIGHT SECTION */}

      <div className="register-right">

        <div className="register-card">

          <div className="register-card-heart">♥</div>

          <h2>Create Account!</h2>

          <p className="register-subtitle">
            Register to begin your health journey
          </p>

          <form onSubmit={handleRegister}>

            <div className="register-form-group">
              <label>Full Name</label>

              <div className="register-input-box">
                <span>♙</span>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="register-form-group">
              <label>Email Address</label>

              <div className="register-input-box">
                <span>✉</span>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="register-form-group">
              <label>Password</label>

              <div className="register-input-box">
                <span>♙</span>
                <input
                  type="password"
                  placeholder="Create your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="register-form-group">
              <label>Confirm Password</label>

              <div className="register-input-box">
                <span>♙</span>
                <input
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "♡  Create Account"}
            </button>

          </form>

          <p className="register-login-link">
            Already have an account?
            <Link to="/login"> Login here ›</Link>
          </p>

          <p className="register-security">
            ♥ Your health journey, safely tracked.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Register;
