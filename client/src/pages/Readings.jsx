import "./Reading.css";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";


const API = "http://localhost:5000/api/glucose";

const timeSlots = [
  "Morning",
  "After breakfast",
  "After lunch",
  "After dinner",
];

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateString(date) {
  if (!date) return "";

  const d = new Date(date);

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(d);
}
function Readings() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [date, setDate] = useState(getToday());
  const [timeSlot, setTimeSlot] = useState("Morning");
  const [value, setValue] = useState("");

  const [readings, setReadings] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch all readings
  const fetchReadings = async () => {
    try {
      const response = await fetch(`${API}/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch readings");
      }

      setReadings(data.readings || []);
    } catch (error) {
      setMessage(error.message || "Server connection failed");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReadings();
  }, []);

  // Reset form
  const resetForm = () => {
    setDate(getToday());
    setTimeSlot("Morning");
    setValue("");
    setEditingId(null);
  };

  // Validate reading
  const validateReading = () => {
    if (!value.trim()) {
      return "Please enter a glucose value.";
    }

    if (
      !Number.isInteger(Number(value)) ||
      Number(value) < 40 ||
      Number(value) > 600
    ) {
      return "Value must be between 40 and 600 mg/dl.";
    }

    if (date > getToday()) {
      return "Date cannot be in the future.";
    }

    const otherReadings = readings.filter(
      (reading) => String(reading.id) !== String(editingId)
    );

    const sameDateReadings = otherReadings.filter(
      (reading) => getDateString(reading.reading_date) === date
    );

    const duplicate = sameDateReadings.some(
      (reading) =>
        reading.time_slot.toLowerCase() === timeSlot.toLowerCase()
    );

    if (duplicate) {
      return `You already have an ${timeSlot} reading for this date.`;
    }

    if (sameDateReadings.length >= 4) {
      return "You can add only 4 readings per day.";
    }

    return null;
  };

  // Add or Update reading
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const validationError = validateReading();

    if (validationError) {
      setMessage(validationError);
      setMessageType("error");
      return;
    }

    setSaving(true);

    try {
      const isEditing = editingId !== null;

      const url = isEditing
        ? `${API}/update/${editingId}`
        : `${API}/add`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reading_date: date,
          time_slot: timeSlot,
          value: Number(value),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save reading");
      }

      setMessage(
        data.message ||
          (isEditing
            ? "Reading updated successfully!"
            : "Reading added successfully!")
      );

      setMessageType("success");

      resetForm();
      await fetchReadings();

    } catch (error) {
      setMessage(error.message || "Server connection failed");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // Edit reading
  const handleEdit = (reading) => {
    setEditingId(reading.id);
    setDate(getDateString(reading.reading_date));
    setTimeSlot(reading.time_slot);
    setValue(String(reading.value));

    setMessage("Editing selected reading.");
    setMessageType("success");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete reading
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this glucose reading?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API}/delete/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete reading");
      }

      if (String(editingId) === String(id)) {
        resetForm();
      }

      setMessage(data.message || "Reading deleted successfully!");
      setMessageType("success");

      await fetchReadings();

    } catch (error) {
      setMessage(error.message || "Server connection failed");
      setMessageType("error");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const sortedReadings = [...readings].sort((a, b) => {
    return (
      new Date(b.reading_date) - new Date(a.reading_date) ||
      Number(b.id) - Number(a.id)
    );
  });

  return (
    <div className="reading-layout">

      {/* Sidebar */}
      <aside className="reading-sidebar">

        <div className="reading-brand">
          <div className="brand-heart">♥</div>
          <div>
            <h2>Sweety</h2>
            <span>BLOOD GLUCOSE TRACKER</span>
          </div>
        </div>

        <p className="reading-menu-label">MAIN MENU</p>

        <nav className="reading-navigation">

          <button onClick={() => navigate("/dashboard")}>
            <span>▦</span> Dashboard
          </button>

          <button className="reading-active">
            <span>＋</span> Glucose Readings
          </button>

          <button onClick={() => navigate("/daily-report")}>
            <span>▤</span> Daily Report
          </button>

          <button onClick={() => navigate("/monthly-report")}>
            <span>▥</span> Monthly Report
          </button>

        </nav>

        <div className="reading-sidebar-bottom">

          <div className="reading-health-note">
            <span>♥</span>
            <h4>Stay Healthy</h4>
            <p>
              Small steps every day lead to a healthier life.
            </p>
          </div>

          <button className="reading-logout" onClick={handleLogout}>
            ← Logout
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="reading-main">

        <header className="reading-topbar">

          <div>
            <span className="reading-eyebrow">
              YOUR HEALTH JOURNEY
            </span>
            <h1>Glucose Readings</h1>
            <p>
              Track and manage your daily blood glucose levels.
            </p>
          </div>

          <div className="reading-profile">
            <div className="reading-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.name || "User"}</strong>
              <span>My Account</span>
            </div>
          </div>

        </header>

        {/* Welcome Banner */}
        <section className="reading-banner">

          <div className="reading-banner-content">
            <span>YOUR HEALTH MATTERS</span>
            <h2>Take Care of Your Health! ♥</h2>
            <p>
              Keep track of your blood glucose and stay
              healthy every day.
            </p>
          </div>

          <div className="reading-glucose-illustration">
            <span className="reading-heart-one">♡</span>

            <div className="glucose-device">
              <span>♥</span>
              <strong>120</strong>
              <small>mg/dL</small>
              <p>Stay Healthy</p>
            </div>

            <span className="reading-heart-two">♡</span>
          </div>

        </section>

        {/* Add / Edit Form */}
        <section className="reading-form-section">

          <div className="reading-section-heading">

            <div>
              <span className="reading-eyebrow">
                DAILY HEALTH TRACKER
              </span>

              <h2>
                {editingId ? "Edit Glucose Reading" : "Add New Reading"}
              </h2>

              <p>
                {editingId
                  ? "Update your existing glucose details."
                  : "Enter your glucose details below."}
              </p>
            </div>

            <div className="reading-form-icon">♥</div>

          </div>

          <form onSubmit={handleSubmit}>

            <div className="reading-form-grid">

              <div className="reading-field">
                <label>Reading Date</label>

                <input
                  type="date"
                  value={date}
                  max={getToday()}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="reading-field">
                <label>Time Slot</label>

                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                >
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="reading-field reading-value-field">
                <label>Glucose Value (mg/dL)</label>

                <div className="reading-value-input">

                  <input
                    type="number"
                    min="40"
                    max="600"
                    step="1"
                    placeholder="Enter glucose value"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    required
                  />

                  <span>mg/dL</span>

                </div>
              </div>

            </div>

            <div className="reading-form-footer">

              <p>♥ Your health matters. Keep tracking!</p>

              <div className="reading-form-actions">

                {editingId && (
                  <button
                    type="button"
                    className="reading-cancel"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}

                <button
                  className="reading-save"
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "✓ Update Reading"
                    : "+ Save Reading"}
                </button>

              </div>

            </div>

          </form>

          {message && (
            <div
              className={`reading-message ${messageType}`}
              role="status"
            >
              {message}
            </div>
          )}

        </section>

        {/* All Readings Table */}
        <section className="reading-history-section">

          <div className="reading-section-heading">

            <div>
              <span className="reading-eyebrow">
                YOUR HEALTH HISTORY
              </span>

              <h2>All Glucose Readings</h2>

              <p>
                View, edit and manage your recorded readings.
              </p>
            </div>

            <div className="reading-total">
              {readings.length} Readings
            </div>

          </div>

          {loading ? (

            <p className="history-empty">Loading readings...</p>

          ) : sortedReadings.length === 0 ? (

            <div className="history-empty">
              <span>♡</span>
              <h3>No Readings Yet</h3>
              <p>
                Start tracking your glucose by adding your first reading.
              </p>
            </div>

          ) : (

            <div className="reading-table-wrapper">

              <table className="reading-history-table">

                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Glucose Value</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {sortedReadings.map((reading) => (

                    <tr key={reading.id}>

                      <td>
                        {new Date(
                          getDateString(reading.reading_date) + "T00:00:00"
                        ).toLocaleDateString("en-IN")}
                      </td>

                      <td>
                        <span className="history-slot">
                          {reading.time_slot}
                        </span>
                      </td>

                      <td>
                        <strong className="history-value">
                          {reading.value} mg/dL
                        </strong>
                      </td>

                      <td>
                        <div className="history-actions">

                          <button
                            className="history-edit"
                            onClick={() => handleEdit(reading)}
                            type="button"
                          >
                            ✎ Edit
                          </button>

                          <button
                            className="history-delete"
                            onClick={() => handleDelete(reading.id)}
                            type="button"
                          >
                            ✕ Delete
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* Bottom Note */}
        <div className="reading-bottom-note">
          <span>♥</span>

          <div>
            <strong>Stay Healthy, Stay Happy!</strong>
            <p>
              Every small step towards better health matters.
            </p>
          </div>
        </div>

        <button
          className="reading-back"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

      </main>

    </div>
  );
}

export default Readings;
