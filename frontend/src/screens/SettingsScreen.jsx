
import { useState } from "react";
import {
  ArrowLeft,
  Bell,
  Bluetooth,
  Clock3,
  LogOut,
  ShieldCheck,
  UserRound,
  Settings,
} from "lucide-react";

import "./SettingsScreen.css";

export default function SettingsScreen({
  user,
  onBack,
  onLogout,
}) {
  // Get the currently logged-in user's details
  const currentUser = user || null;

  const [notifications, setNotifications] = useState(
    () => localStorage.getItem("postureNotifications") !== "false"
  );

  const [reminders, setReminders] = useState(
    () => localStorage.getItem("postureReminders") !== "false"
  );

  const [delay, setDelay] = useState(
    () => localStorage.getItem("postureReminderDelay") || "5"
  );

  function updateNotifications(value) {
    setNotifications(value);
    localStorage.setItem(
      "postureNotifications",
      String(value)
    );
  }

  function updateReminders(value) {
    setReminders(value);
    localStorage.setItem(
      "postureReminders",
      String(value)
    );
  }

  function updateDelay(value) {
    setDelay(value);
    localStorage.setItem("postureReminderDelay", value);
  }

  return (
    <main className="settings-screen">
      <header className="settings-header">
        <button
          type="button"
          className="settings-back-button"
          onClick={onBack}
          aria-label="Go back"
        >
          <ArrowLeft size={21} />
        </button>

        <div>
          <p className="settings-eyebrow">
            Your preferences
          </p>

          <h1>Settings</h1>

          <p className="settings-subtitle">
            Make posture monitoring work for you.
          </p>
        </div>

        <div className="settings-header-icon">
          <Settings size={20} />
        </div>
      </header>

      {/* ACCOUNT SECTION */}

      <section className="settings-section">
        <div className="settings-section-heading">
          <UserRound size={17} />
          <h2>Account</h2>
        </div>

        <div className="settings-card">
          <div className="settings-row">
            <div>
              <strong>Profile</strong>

              <p>
                {currentUser?.name?.trim() ||
                  "Not available"}
              </p>
            </div>
          </div>

          <div className="settings-row">
            <div>
              <strong>Email</strong>

              <p>
                {currentUser?.email?.trim() ||
                  "Not available"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* NOTIFICATIONS SECTION */}

      <section className="settings-section">
        <div className="settings-section-heading">
          <Bell size={17} />
          <h2>Notifications</h2>
        </div>

        <div className="settings-card">
          <div className="settings-row">
            <div>
              <strong>Posture alerts</strong>

              <p>
                Get notified about incorrect posture.
              </p>
            </div>

            <input
              type="checkbox"
              className="settings-toggle"
              checked={notifications}
              onChange={(e) =>
                updateNotifications(e.target.checked)
              }
              aria-label="Posture alerts"
            />
          </div>

          <div className="settings-row">
            <div>
              <strong>Reminder notifications</strong>

              <p>
                Receive reminders to check your posture.
              </p>
            </div>

            <input
              type="checkbox"
              className="settings-toggle"
              checked={reminders}
              onChange={(e) =>
                updateReminders(e.target.checked)
              }
              aria-label="Reminder notifications"
            />
          </div>
        </div>
      </section>

      {/* POSTURE REMINDERS SECTION */}

      <section className="settings-section">
        <div className="settings-section-heading">
          <Clock3 size={17} />
          <h2>Posture reminders</h2>
        </div>

        <div className="settings-card">
          <div className="settings-row">
            <div>
              <strong>Alert delay</strong>

              <p>
                Time in incorrect posture before an alert.
              </p>
            </div>
          </div>

          <select
            className="settings-select"
            value={delay}
            onChange={(e) =>
              updateDelay(e.target.value)
            }
            aria-label="Alert delay"
          >
            <option value="1">1 minute</option>
            <option value="3">3 minutes</option>
            <option value="5">5 minutes</option>
            <option value="10">10 minutes</option>
            <option value="15">15 minutes</option>
          </select>
        </div>
      </section>

      {/* SENSOR CONNECTION SECTION */}

      <section className="settings-section">
        <div className="settings-section-heading">
          <Bluetooth size={17} />
          <h2>Sensor connection</h2>
        </div>

        <div className="settings-card">
          <div className="settings-row">
            <div>
              <strong>ESP32 posture sensor</strong>
              <p>Not connected</p>
            </div>

            <span className="settings-status">
              Demo mode
            </span>
          </div>

          <p className="settings-sensor-note">
            Bluetooth sensor pairing will be added after
            the app interface is completed.
          </p>
        </div>
      </section>

      {/* ABOUT SECTION */}

      <section className="settings-section">
        <div className="settings-section-heading">
          <ShieldCheck size={17} />
          <h2>About</h2>
        </div>

        <div className="settings-card">
          <div className="settings-row">
            <div>
              <strong>Posture Monitoring</strong>
              <p>Version 1.0 · Prototype</p>
            </div>
          </div>
        </div>
      </section>

      {/* LOGOUT BUTTON */}

      <button
        type="button"
        className="settings-logout-button"
        onClick={onLogout}
      >
        <LogOut size={18} />
        Log out
      </button>
    </main>
  );
}
