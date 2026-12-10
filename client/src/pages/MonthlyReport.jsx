
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MonthlyReport.css";

function MonthlyReport() {
  const navigate = useNavigate();

  const today = new Date();

  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [report, setReport] = useState(null);
  const [message, setMessage] = useState("");

  const fetchReport = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/glucose/monthly-report?month=${month}&year=${year}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to fetch report");
        return;
      }

      setReport(data);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Server connection failed");
    }
  };

  const formatMonth = (month, year) => {
    return new Date(year, month - 1).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric"
    });
  };

  const renderSummary = (title, data, type) => (
    <div className={`monthly-summary-card ${type}`}>

      <div className="monthly-summary-heading">
        <div>
          <span className="monthly-card-label">
            MONTHLY OVERVIEW
          </span>
          <h3>{title}</h3>
        </div>

        <div className="monthly-summary-icon">♥</div>
      </div>

      <div className="monthly-stats">

        <div className="monthly-stat">
          <div className="monthly-stat-icon">▤</div>
          <span>Total Readings</span>
          <strong>{data.total_readings}</strong>
          <small>Recorded readings</small>
        </div>

        <div className="monthly-stat">
          <div className="monthly-stat-icon monthly-high-icon">↑</div>
          <span>Highest Value</span>
          <strong>
            {data.highest_value ?? "--"}
            <small> mg/dL</small>
          </strong>
          <small>Maximum reading</small>
        </div>

        <div className="monthly-stat">
          <div className="monthly-stat-icon monthly-low-icon">↓</div>
          <span>Lowest Value</span>
          <strong>
            {data.lowest_value ?? "--"}
            <small> mg/dL</small>
          </strong>
          <small>Minimum reading</small>
        </div>

        <div className="monthly-stat">
          <div className="monthly-stat-icon monthly-average-icon">♡</div>
          <span>Average Value</span>
          <strong>
            {data.average_value ?? "--"}
            <small> mg/dL</small>
          </strong>
          <small>Monthly average</small>
        </div>

      </div>
    </div>
  );

  return (
    <div className="monthly-layout">

      {/* Sidebar */}
      <aside className="monthly-sidebar">

        <div className="monthly-brand">
          <div className="monthly-brand-heart">♥</div>
          <div>
            <h2>Sweety</h2>
            <span>BLOOD GLUCOSE TRACKER</span>
          </div>
        </div>

        <p className="monthly-menu-label">MAIN MENU</p>

        <nav className="monthly-navigation">

          <button onClick={() => navigate("/dashboard")}>
            <span>▦</span> Dashboard
          </button>

          <button onClick={() => navigate("/readings")}>
            <span>＋</span> Glucose Readings
          </button>

          <button onClick={() => navigate("/daily-report")}>
            <span>▤</span> Daily Report
          </button>

          <button className="monthly-active">
            <span>▥</span> Monthly Report
          </button>

        </nav>

        <div className="monthly-sidebar-bottom">

          <div className="monthly-health-note">
            <span>♥</span>
            <h4>Stay Healthy</h4>
            <p>
              Small steps every day lead to a
              healthier life.
            </p>
          </div>

          <button
            className="monthly-logout"
            onClick={() => navigate("/")}
          >
            ← Logout
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="monthly-main">

        {/* Header */}
        <header className="monthly-topbar">

          <div>
            <span className="monthly-eyebrow">
              YOUR HEALTH JOURNEY
            </span>

            <h1>Monthly Report</h1>

            <p>
              Review your monthly glucose readings and health summary.
            </p>
          </div>

          <div className="monthly-profile">
            <div className="monthly-avatar">♥</div>
            <div>
              <strong>Sweety</strong>
              <span>My Account</span>
            </div>
          </div>

        </header>

        {/* Health Banner */}
        <section className="monthly-banner">

          <div className="monthly-banner-content">

            <span>YOUR HEALTH MATTERS</span>

            <h2>Your Monthly Health Journey! ♥</h2>

            <p>
              Track your progress month by month and
              take a step towards a healthier life.
            </p>

          </div>

          <div className="monthly-banner-icon">
            <div className="monthly-calendar-illustration">
              <span>♥</span>
              <strong>{month}</strong>
              <small>{year}</small>
            </div>
            <span className="monthly-floating-heart">♡</span>
          </div>

        </section>

        {/* Filter Card */}
        <section className="monthly-filter-card">

          <div className="monthly-section-heading">

            <div>
              <span className="monthly-eyebrow">
                MONTHLY HEALTH TRACKER
              </span>

              <h2>Generate Monthly Report</h2>

              <p>
                Choose a month and year to view your glucose summary.
              </p>
            </div>

            <div className="monthly-calendar-icon">▦</div>

          </div>

          <div className="monthly-form">

            <div className="monthly-field">
              <label>Select Month</label>

              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
              >
                {Array.from({ length: 12 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {new Date(2000, index).toLocaleDateString("en-IN", {
                      month: "long"
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div className="monthly-field">
              <label>Select Year</label>

              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </div>

          </div>

          <button
            className="monthly-generate"
            onClick={fetchReport}
          >
            ▤ Generate Report
          </button>

          {message && (
            <div className="monthly-message">
              {message}
            </div>
          )}

        </section>

        {/* Monthly Results */}
        {report && (
          <section className="monthly-results">

            <div className="monthly-results-heading">
              <div>
                <span className="monthly-eyebrow">
                  YOUR HEALTH OVERVIEW
                </span>

                <h2>Monthly Statistics</h2>

                <p>
                  Compare your current and previous month readings.
                </p>
              </div>

              <div className="monthly-results-heart">♥</div>
            </div>

            {renderSummary(
              `Current Month - ${formatMonth(
                report.current_month.month,
                report.current_month.year
              )}`,
              report.current_month.report,
              "monthly-current"
            )}

            {renderSummary(
              `Previous Month - ${formatMonth(
                report.previous_month.month,
                report.previous_month.year
              )}`,
              report.previous_month.report,
              "monthly-previous"
            )}

          </section>
        )}

        {/* Bottom Note */}
        <div className="monthly-bottom-note">
          <span>♥</span>

          <div>
            <strong>Stay Healthy, Stay Happy!</strong>
            <p>
              Every small step towards better health matters.
            </p>
          </div>
        </div>

        <button
          className="monthly-back"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

      </main>
    </div>
  );
}

export default MonthlyReport;
