
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [readings, setReadings] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReadings = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/glucose/all",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || "Unable to fetch readings");
          return;
        }

        setReadings(data.readings || []);
      } catch (error) {
        console.error(error);
        setMessage("Server connection failed");
      } finally {
        setLoading(false);
      }
    };

    fetchReadings();
  }, []);

  const today = new Date().toLocaleDateString("en-CA");

  const todayReadings = readings.filter((reading) => {
    const readingDate = new Date(reading.reading_date)
      .toLocaleDateString("en-CA");

    return readingDate === today;
  });

  const timeSlots = [
    "Morning",
    "After Breakfast",
    "After Lunch",
    "After Dinner",
  ];

  const totalReadings = readings.length;

  const average = totalReadings
    ? (
        readings.reduce(
          (sum, reading) => sum + Number(reading.value),
          0
        ) / totalReadings
      ).toFixed(1)
    : "--";

  const latestReading = readings.length
    ? readings.reduce((latest, current) =>
        new Date(current.reading_date) >
        new Date(latest.reading_date)
          ? current
          : latest
      )
    : null;

  const recentReadings = [...readings]
    .sort(
      (a, b) =>
        new Date(b.reading_date) - new Date(a.reading_date)
    )
    .slice(0, 5);

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dateString = date.toLocaleDateString("en-CA");

    const dayReadings = readings.filter((reading) => {
      return (
        new Date(reading.reading_date).toLocaleDateString("en-CA") ===
        dateString
      );
    });

    const value = dayReadings.length
      ? dayReadings.reduce(
          (sum, reading) => sum + Number(reading.value),
          0
        ) / dayReadings.length
      : 0;

    return {
      day: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      value,
    };
  });

  const maxChartValue = Math.max(
    180,
    ...weeklyData.map((item) => item.value)
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="sweety-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <span>♥</span>
          </div>

          <div className="brand-name">
            <h2>Sweety</h2>
            <span>BLOOD GLUCOSE TRACKER</span>
          </div>
        </div>

        <div className="sidebar-divider"></div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="sidebar-nav">

          <button className="nav-item active">
            <span className="nav-icon">▦</span>
            Dashboard
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/readings")}
          >
            <span className="nav-icon">＋</span>
            Glucose Readings
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/daily-report")}
          >
            <span className="nav-icon">▤</span>
            Daily Report
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/monthly-report")}
          >
            <span className="nav-icon">▥</span>
            Monthly Report
          </button>

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-health-card">
            <div className="health-heart">♥</div>
            <h4>Stay Healthy!</h4>
            <p>
              Small steps every day lead to a healthier life.
            </p>
            <div className="health-decoration">♡</div>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            <span>⇥</span>
            Logout
          </button>

        </div>

        <div className="sidebar-footer">
          Made with <span>♥</span> for you
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="topbar">

          <div>
            <span className="topbar-label">
              YOUR HEALTH JOURNEY
            </span>
            <h2>Dashboard</h2>
            <p>Welcome to your personal health space.</p>
          </div>

          <div className="profile">

            <div className="profile-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <h4>{user?.name || "User"}</h4>
              <span>My Account</span>
            </div>

            <span className="profile-heart">♥</span>

          </div>

        </header>

        {/* WELCOME BANNER */}
        <section className="welcome-banner">

          <div className="welcome-content">
            <span className="welcome-label">
              ♡ YOUR HEALTH MATTERS
            </span>

            <h1>
              Hello, {user?.name || "User"}!
            </h1>

            <p>
              Welcome back! Keep track of your blood glucose
              and take care of your health every day.
            </p>

            <button
              className="primary-btn"
              onClick={() => navigate("/readings")}
            >
              <span>＋</span> Add New Reading
            </button>
          </div>

          <div className="welcome-illustration">
            <div className="welcome-circle">
              <div className="welcome-drop">♥</div>
              <div className="welcome-meter">
                <span>120</span>
                <small>mg/dL</small>
              </div>
              <div className="welcome-meter-heart">♥</div>
            </div>
            <span className="welcome-floating-heart">♡</span>
            <span className="welcome-sparkle">✦</span>
          </div>

          <div className="banner-decoration banner-decoration-one"></div>
          <div className="banner-decoration banner-decoration-two"></div>

        </section>

        {/* STATISTICS */}
        <section className="summary-section">

          <div className="section-heading">
            <div>
              <span className="section-eyebrow">YOUR STATISTICS</span>
              <h2>Health Overview</h2>
              <p>Let's take a look at your glucose activity.</p>
            </div>

            <span className="overview-heart">♡</span>
          </div>

          <div className="summary-grid">

            <div className="summary-card purple-card">
              <div className="card-top">
                <span>Total Readings</span>
                <div className="card-icon">▤</div>
              </div>
              <h2>{totalReadings}</h2>
              <p>All recorded readings</p>
              <div className="card-decoration">♡</div>
            </div>

            <div className="summary-card pink-card">
              <div className="card-top">
                <span>Today's Readings</span>
                <div className="card-icon">♥</div>
              </div>
              <h2>{todayReadings.length}</h2>
              <p>Recorded today</p>
              <div className="card-decoration">♡</div>
            </div>

            <div className="summary-card lavender-card">
              <div className="card-top">
                <span>Average Glucose</span>
                <div className="card-icon">⌁</div>
              </div>
              <h2>{average}</h2>
              <p>mg/dL · All readings</p>
              <div className="card-decoration">♡</div>
            </div>

            <div className="summary-card peach-card">
              <div className="card-top">
                <span>Latest Reading</span>
                <div className="card-icon">◷</div>
              </div>
              <h2>
                {latestReading ? latestReading.value : "--"}
              </h2>
              <p>mg/dL · Latest recorded</p>
              <div className="card-decoration">♡</div>
            </div>

          </div>
        </section>

        {/* CHART AND TODAY'S READINGS */}
        <section className="content-grid">

          <div className="panel chart-panel">

            <div className="panel-heading">
              <div>
                <span className="section-eyebrow">
                  WEEKLY ACTIVITY
                </span>
                <h2>Glucose Trends</h2>
                <p>Your last 7 days overview</p>
              </div>

              <span className="chart-badge">♡ Weekly</span>
            </div>

            <div className="chart-area">

              {weeklyData.map((item, index) => (
                <div className="chart-column" key={index}>

                  <div className="bar-wrapper">

                    {item.value > 0 && (
                      <span className="bar-value">
                        {Math.round(item.value)}
                      </span>
                    )}

                    <div
                      className="chart-bar"
                      style={{
                        height:
                          item.value > 0
                            ? `${Math.max(
                                8,
                                (item.value / maxChartValue) * 100
                              )}%`
                            : "4px",
                      }}
                    />

                  </div>

                  <span className="chart-day">{item.day}</span>

                </div>
              ))}

            </div>

            <p className="chart-note">
              ♡ Average daily glucose readings · mg/dL
            </p>

          </div>

          {/* TODAY'S SCHEDULE */}
          <div className="panel today-panel">

            <div className="panel-heading">
              <div>
                <span className="section-eyebrow">
                  DAILY SCHEDULE
                </span>
                <h2>Today's Readings</h2>
                <p>Your glucose reading schedule</p>
              </div>

              <span className="today-icon">♥</span>
            </div>

            <div className="today-list">

              {timeSlots.map((slot) => {
               const reading = todayReadings.find((item) =>
               String(item.time_slot || "").trim().toLowerCase() ===
               slot.trim().toLowerCase()
              );


                return (
                  <div className="today-item" key={slot}>

                    <div className="slot-info">
                      <span className="slot-dot"></span>
                      <span>{slot}</span>
                    </div>

                    <strong>
                      {reading
                        ? `${reading.value} mg/dL`
                        : "--"}
                    </strong>

                  </div>
                );
              })}

            </div>

            <button
              className="text-btn"
              onClick={() => navigate("/readings")}
            >
              Manage Readings →
            </button>

          </div>

        </section>

        {/* RECENT READINGS */}
        <section className="panel recent-panel">

          <div className="panel-heading">

            <div>
              <span className="section-eyebrow">
                YOUR HISTORY
              </span>
              <h2>Recent Glucose Readings</h2>
              <p>Your latest recorded measurements</p>
            </div>

            <button
              className="view-btn"
              onClick={() => navigate("/readings")}
            >
              View All →
            </button>

          </div>

          {loading ? (
            <p className="empty-message">Loading readings...</p>
          ) : recentReadings.length === 0 ? (
            <div className="empty-message">
              <span>♡</span>
              <p>No glucose readings found.</p>
              <button
                className="primary-btn"
                onClick={() => navigate("/readings")}
              >
                Add Your First Reading
              </button>
            </div>
          ) : (
            <div className="table-wrapper">

              <table className="readings-table">

                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Glucose Level</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentReadings.map((reading) => (
                    <tr key={reading.id}>

                      <td>
                        {new Date(
                          reading.reading_date
                        ).toLocaleDateString("en-IN")}
                      </td>

                      <td>{reading.time_slot}</td>

                      <td className="glucose-value">
                        {reading.value} mg/dL
                      </td>

                      <td>
                        <span className="record-status">
                          Recorded
                        </span>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

          {message && (
            <p className="error-message">{message}</p>
          )}

        </section>

        <footer className="dashboard-footer">
          <p>
            © 2026 Sweety Healthcare.
            Made with <span>♥</span> for a healthier you.
          </p>
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
