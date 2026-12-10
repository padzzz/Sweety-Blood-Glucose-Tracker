
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./DailyReport.css";

function DailyReport() {
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString("en-CA");

  const [date, setDate] = useState(today);
  const [report, setReport] = useState(null);
  const [readings, setReadings] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    if (!date) {
      setMessage("Please select a date.");
      return;
    }

    setLoading(true);
    setReport(null);
    setReadings([]);
    setMessage("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/glucose/daily-report?date=${date}`,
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

      setReport(data.report);
      setReadings(data.readings || []);
    } catch (error) {
      console.error(error);
      setMessage("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = [
    "Morning",
    "After breakfast",
    "After lunch",
    "After dinner"
  ];

  const getReading = (slot) =>
    readings.find((reading) => reading.time_slot === slot);

  return (
    <div className="daily-layout">

      {/* Sidebar */}
      <aside className="daily-sidebar">

        <div className="daily-brand">
          <div className="daily-brand-heart">♥</div>
          <div>
            <h2>Sweety</h2>
            <span>BLOOD GLUCOSE TRACKER</span>
          </div>
        </div>

        <p className="daily-menu-label">MAIN MENU</p>

        <nav className="daily-navigation">
          <button onClick={() => navigate("/dashboard")}>
            <span>▦</span> Dashboard
          </button>

          <button onClick={() => navigate("/readings")}>
            <span>＋</span> Glucose Readings
          </button>

          <button className="daily-active">
            <span>▤</span> Daily Report
          </button>

          <button onClick={() => navigate("/monthly-report")}>
            <span>▥</span> Monthly Report
          </button>
        </nav>

        <div className="daily-sidebar-bottom">
          <div className="daily-health-note">
            <span>♥</span>
            <h4>Stay Healthy</h4>
            <p>
              Small steps every day lead to a
              healthier life.
            </p>
          </div>

          <button
            className="daily-logout"
            onClick={() => navigate("/")}
          >
            ← Logout
          </button>
        </div>

      </aside>

      {/* Main Content */}
      <main className="daily-main">

        {/* Header */}
        <header className="daily-topbar">
          <div>
            <span className="daily-eyebrow">
              YOUR HEALTH JOURNEY
            </span>

            <h1>Daily Report</h1>

            <p>
              Monitor your daily glucose levels and health summary.
            </p>
          </div>

          <div className="daily-profile">
            <div className="daily-avatar">♥</div>
            <div>
              <strong>Sweety</strong>
              <span>My Account</span>
            </div>
          </div>
        </header>

        {/* Health Banner */}
        <section className="daily-banner">
          <div className="daily-banner-content">
            <span>YOUR HEALTH MATTERS</span>

            <h2>Your Daily Health Summary! ♥</h2>

            <p>
              Understand your glucose levels and
              take care of your health every day.
            </p>
          </div>

          <div className="daily-banner-icon">
            <div className="daily-report-heart">♥</div>
            <span>♡</span>
          </div>
        </section>

        {/* Date Selection */}
        <section className="daily-filter-card">

          <div className="daily-section-heading">
            <div>
              <span className="daily-eyebrow">
                DAILY HEALTH TRACKER
              </span>

              <h2>Generate Daily Report</h2>

              <p>
                Select a date to view your glucose summary.
              </p>
            </div>

            <div className="daily-calendar-icon">▦</div>
          </div>

          <div className="daily-filter-content">

            <div className="daily-field">
              <label>Select Date</label>

              <input
                type="date"
                value={date}
                max={today}
                onChange={(e) => {
                  setDate(e.target.value);
                  setReport(null);
                  setReadings([]);
                  setMessage("");
                }}
              />
            </div>

            <button
              className="daily-generate"
              onClick={fetchReport}
              disabled={loading}
            >
              {loading ? "Generating..." : "▤ Generate Report"}
            </button>

          </div>

          {message && (
            <div className="daily-message">
              {message}
            </div>
          )}

        </section>

        {/* Report Results */}
        {report && (
          <>
            {Number(report.total_readings) === 0 ? (

              /* Friendly Empty State */
              <section className="daily-empty-state">
                <div className="daily-empty-icon">♡</div>

                <h2>No Readings Found</h2>

                <p>
                  You haven't recorded any glucose readings
                  for this date.
                </p>

                <button
                  className="daily-generate"
                  onClick={() => navigate("/readings")}
                >
                  + Add Glucose Reading
                </button>
              </section>

            ) : (

              <>
                {/* Report Statistics */}
                <section className="daily-summary">

                  <div className="daily-summary-heading">
                    <div>
                      <span className="daily-eyebrow">
                        YOUR DAILY OVERVIEW
                      </span>

                      <h2>Report Summary</h2>

                      <p>
                        Here is your glucose report for the selected date.
                      </p>
                    </div>

                    <div className="daily-summary-heart">♥</div>
                  </div>

                  <div className="daily-stats">

                    <div className="daily-stat daily-stat-total">
                      <div className="daily-stat-icon">▤</div>
                      <span>Total Readings</span>
                      <strong>{report.total_readings}</strong>
                      <small>Recorded today</small>
                    </div>

                    <div className="daily-stat daily-stat-high">
                      <div className="daily-stat-icon">↑</div>
                      <span>Highest Value</span>
                      <strong>
                        {report.highest_value}
                        <small> mg/dL</small>
                      </strong>
                      <small>Maximum reading</small>
                    </div>

                    <div className="daily-stat daily-stat-low">
                      <div className="daily-stat-icon">↓</div>
                      <span>Lowest Value</span>
                      <strong>
                        {report.lowest_value}
                        <small> mg/dL</small>
                      </strong>
                      <small>Minimum reading</small>
                    </div>

                    <div className="daily-stat daily-stat-average">
                      <div className="daily-stat-icon">♡</div>
                      <span>Average Value</span>
                      <strong>
                        {report.average_value}
                        <small> mg/dL</small>
                      </strong>
                      <small>Daily average</small>
                    </div>

                  </div>
                </section>

                {/* Readings by Time Slot */}
                <section className="daily-readings-section">

                  <div className="daily-readings-heading">
                    <div>
                      <span className="daily-eyebrow">
                        DAILY READING DETAILS
                      </span>

                      <h2>Readings by Time Slot</h2>

                      <p>
                        Your recorded glucose levels throughout the day.
                      </p>
                    </div>

                    <div className="daily-calendar-icon">◷</div>
                  </div>

                  <div className="daily-reading-list">

                    {timeSlots.map((slot) => {
                      const reading = getReading(slot);

                      return (
                        <div
                          className={`daily-reading-item ${
                            reading ? "reading-recorded" : "reading-empty"
                          }`}
                          key={slot}
                        >

                          <div className="daily-reading-info">
                            <div className="daily-reading-icon">
                              {slot === "Morning" ? "☀" :
                               slot === "After breakfast" ? "☕" :
                               slot === "After lunch" ? "🍽" : "🌙"}
                            </div>

                            <div>
                              <h3>{slot}</h3>
                              <span>
                                {reading
                                  ? "Reading recorded"
                                  : "No reading recorded"}
                              </span>
                            </div>
                          </div>

                          <div className="daily-reading-value">
                            {reading ? (
                              <>
                                <strong>{reading.value}</strong>
                                <span>mg/dL</span>
                              </>
                            ) : (
                              <strong className="daily-no-value">--</strong>
                            )}
                          </div>

                        </div>
                      );
                    })}

                  </div>

                </section>
              </>
            )}
          </>
        )}

        {/* Bottom Note */}
        <div className="daily-bottom-note">
          <span>♥</span>

          <div>
            <strong>Stay Healthy, Stay Happy!</strong>
            <p>
              Every small step towards better health matters.
            </p>
          </div>
        </div>

        <button
          className="daily-back"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

      </main>
    </div>
  );
}

export default DailyReport;
