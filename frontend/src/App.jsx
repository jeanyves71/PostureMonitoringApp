
import { useState } from "react";
import {
  Activity,
  House,
  Layers,
  Trophy,
  Settings,
  Check,
  CheckCircle2,
  Plus,
  ArrowLeft,
} from "lucide-react";

import SettingsScreen from "./screens/SettingsScreen";
import PostureTips from "./components/PostureTips";
import "./App.css";
import { DEMO_POSTURE, INITIAL_SENSOR_STATE } from "./sensorData";

const friends = [
  { name: "@maya", streak: 9, points: 900 },
  { name: "@jordan", streak: 8, points: 800 },
  { name: "@Juan", streak: 7, points: 700, me: true },
  { name: "@sam", streak: 6, points: 600 },
  { name: "@quinn", streak: 5, points: 500 },
];

// ------------------------------------------
// LOCAL DEMO ACCOUNT STORAGE
// ------------------------------------------

const ACCOUNTS_KEY = "postureAccounts";
const SESSION_KEY = "postureSession";

function readAccounts() {
  try {
    const accounts = JSON.parse(
      localStorage.getItem(ACCOUNTS_KEY) || "[]"
    );

    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
}

function readSession() {
  try {
    const email = localStorage.getItem(SESSION_KEY);

    if (!email) {
      return null;
    }

    return (
      readAccounts().find(
        (account) => account.email === email
      ) || null
    );
  } catch {
    return null;
  }
}

// ------------------------------------------
// MAIN APPLICATION
// ------------------------------------------

function App() {
  const [screen, setScreen] = useState(() =>
    readSession() ? "live" : "login"
  );

  const [previousScreen, setPreviousScreen] =
    useState("live");

  const [user, setUser] = useState(readSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authError, setAuthError] = useState("");

  const [historyPeriod, setHistoryPeriod] =
    useState("7 days");

  const [leaderboardTab, setLeaderboardTab] =
    useState("Friends");

  // Keep demo values separate from future live Bluetooth measurements.
  // Do not display made-up measurements when real sensors are disconnected.
  const [sensorState] = useState(INITIAL_SENSOR_STATE);
  const posture = DEMO_POSTURE; // Existing dashboard remains in explicit demo mode.
  const isDemoMode = sensorState.mode === "demo";

  // ----------------------------------------
  // LOGIN
  // ----------------------------------------

  function handleLogin(e) {
    e.preventDefault();
    setAuthError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password.trim()) {
      setAuthError(
        "Please enter your email and password."
      );
      return;
    }

    const account = readAccounts().find(
      (item) => item.email === normalizedEmail
    );

    if (!account) {
      setAuthError(
        "No account found with this email. Please register first."
      );
      return;
    }

    // Demo only. Real password verification
    // will be handled by the backend.

    localStorage.setItem(
      SESSION_KEY,
      account.email
    );

    setUser(account);
    setPassword("");
    setScreen("live");
  }

  // ----------------------------------------
  // REGISTRATION
  // ----------------------------------------

  function handleRegister(e) {
    e.preventDefault();
    setAuthError("");

    const fullName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (
      !fullName ||
      !normalizedEmail ||
      !password.trim()
    ) {
      setAuthError("Please complete all fields.");
      return;
    }

    if (password.length < 8) {
      setAuthError(
        "Please use at least 8 characters."
      );
      return;
    }

    const accounts = readAccounts();

    if (
      accounts.some(
        (account) =>
          account.email === normalizedEmail
      )
    ) {
      setAuthError(
        "This email is already registered. Please log in."
      );
      return;
    }

    const newUser = {
      name: fullName,
      email: normalizedEmail,
    };

    localStorage.setItem(
      ACCOUNTS_KEY,
      JSON.stringify([...accounts, newUser])
    );

    localStorage.setItem(
      SESSION_KEY,
      newUser.email
    );

    setUser(newUser);
    setPassword("");
    setName("");
    setScreen("live");
  }

  // ----------------------------------------
  // LOGOUT
  // ----------------------------------------

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY);

    setUser(null);
    setEmail("");
    setPassword("");
    setName("");
    setAuthError("");
    setScreen("login");
  }

  function openSettings() {
    setPreviousScreen(screen);
    setScreen("settings");
  }

  // ----------------------------------------
  // HEADER
  // ----------------------------------------

  function Header({ eyebrow, title, subtitle }) {
    return (
      <header className="app-header">
        <div>
          <p className="header-eyebrow">
            {eyebrow}
          </p>

          <h1>{title}</h1>

          <p className="header-subtitle">
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          className="settings-button"
          onClick={openSettings}
          aria-label="Open settings"
        >
          <Settings size={20} />
        </button>
      </header>
    );
  }

  // ----------------------------------------
  // BOTTOM NAVIGATION
  // ----------------------------------------

  function BottomNavigation() {
    const tabs = [
      {
        id: "live",
        label: "Live",
        icon: Activity,
      },
      {
        id: "home",
        label: "Home",
        icon: House,
      },
      {
        id: "explore",
        label: "Explore",
        icon: Layers,
      },
      {
        id: "leaderboard",
        label: "Leaderboard",
        icon: Trophy,
      },
    ];

    return (
      <nav className="bottom-navigation">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              className={
                screen === tab.id
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() =>
                setScreen(tab.id)
              }
            >
              <Icon size={20} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  // ----------------------------------------
  // LIVE POSTURE DASHBOARD
  // ----------------------------------------

  function LiveScreen() {
    return (
      <>
        <Header
          eyebrow={`Good morning, ${
            user?.name || "User"
          }`}
          title="Your posture"
          subtitle={isDemoMode ? "• Demo mode · Sensors not connected" : "• Live sensor readings"}
        />

        {/* POSTURE STATUS */}

        <section className="posture-status">
          <CheckCircle2 size={23} />

          <div>
            <strong>
              {isDemoMode ? "Demo posture: Optimal" : "Posture: Optimal"}
            </strong>

            <p>
              You're sitting in a balanced position.
            </p>
          </div>
        </section>

        {/* SEAT BALANCE */}

        <section className="dashboard-card">
          <div className="card-title-row">
            <h2>Seat balance</h2>

            <span className="accent-text">
              Demo
            </span>
          </div>

          <div className="seat-values">
            <div>
              <strong>
                {posture.left}%
              </strong>

              <span>Left</span>
            </div>

            <div className="right-value">
              <strong>
                {posture.right}%
              </strong>

              <span>Right</span>
            </div>
          </div>

          <div className="balance-bars">
            <div
              style={{
                flex: posture.left,
              }}
              className="balance-left"
            />

            <div
              style={{
                flex: posture.right,
              }}
              className="balance-right"
            />
          </div>

          <p className="muted-text">
            {isDemoMode ? "Demo: evenly distributed" : "Evenly distributed"}
          </p>
        </section>

        {/* TRUNK POSITION */}

        <section className="dashboard-card">
          <h2>Trunk position</h2>

          <p className="muted-text">
            {isDemoMode ? "Demo: within your optimal zone" : "Within your optimal zone"}
          </p>

          <div className="trunk-layout">
            <div className="trunk-diagram">
              <span className="trunk-back">
                Back
              </span>

              <span className="trunk-left">
                L
              </span>

              <span className="trunk-right">
                R
              </span>

              <div className="trunk-horizontal" />
              <div className="trunk-vertical" />

              <div className="trunk-circle">
                <span />
              </div>

              <span className="trunk-forward">
                Forward
              </span>
            </div>

            <div className="trunk-readings">
              <div>
                <strong>
                  {posture.forwardTilt}°
                </strong>

                <span>
                  Forward tilt
                </span>
              </div>

              <div>
                <strong>
                  {posture.rightLean}°
                </strong>

                <span>
                  Right lean
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* TODAY'S POSTURE TIME */}

        <section className="dashboard-card">
          <h2>
            Today's posture time
          </h2>

          <div className="posture-time-layout">
            <div className="progress-circle">
              <span>75%</span>
            </div>

            <div>
              <strong className="posture-hours">
                {posture.goodHours}h
              </strong>

              <p className="muted-text">
                in good posture /{" "}
                {posture.sittingHours}h sitting
              </p>

              <p className="accent-text small-text">
                7-day streak · +100 pts today
              </p>
            </div>
          </div>
        </section>

        {/* NEW: POSTURE CORRECTION TIPS */}

        <PostureTips />
      </>
    );
  }

  // ----------------------------------------
  // HOME / STREAK SCREEN
  // ----------------------------------------

  function HomeScreen() {
    return (
      <>
        <Header
          eyebrow="A little better, every day"
          title="Your streak"
          subtitle="Healthy habits, at your pace."
        />

        <section className="streak-card">
          <p className="section-eyebrow">
            CURRENT STREAK
          </p>

          <div className="streak-main">
            <div>
              <strong>
                {posture.streak}
              </strong>

              <span>
                days in a row
              </span>
            </div>

            <CheckCircle2 size={47} />
          </div>

          <p className="streak-complete">
            Today complete · +100 points
          </p>
        </section>

        <section className="dashboard-card">
          <div className="card-title-row">
            <h2>Your week</h2>

            <span className="muted-text">
              Nov 6–12
            </span>
          </div>

          <div className="week-days">
            {[
              6, 7, 8, 9, 10, 11, 12,
            ].map((day) => (
              <div
                className="week-day"
                key={day}
              >
                <div className="week-check">
                  <Check size={15} />
                </div>

                <span>{day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-card">
          <div className="card-title-row">
            <h2>
              Today's goal
            </h2>

            <strong className="accent-text">
              3h / 3h
            </strong>
          </div>

          <div className="goal-progress">
            <div />
          </div>

          <p className="muted-text">
            Good posture accumulated throughout
            the day.
          </p>

          <p className="accent-text small-text">
            Take breaks. No need to sit longer.
          </p>
        </section>

        <section className="dashboard-card points-card">
          <h2>
            {posture.points} total points
          </h2>

          <p>
            Earn 100 points once per day at 3h.
          </p>

          <p>
            Days reset at midnight in your time zone.
          </p>

          <p>
            A missed day resets your streak,
            not points.
          </p>
        </section>
      </>
    );
  }

  // ----------------------------------------
  // EXPLORE / HISTORY SCREEN
  // ----------------------------------------

  function ExploreScreen() {
    const chartValues =
      historyPeriod === "7 days"
        ? [70, 77, 75, 82, 79, 90, 86]
        : historyPeriod === "30 days"
          ? [63, 70, 68, 75, 79, 83, 86]
          : [58, 65, 72, 69, 77, 84, 88];

    const points = chartValues
      .map((value, index) => {
        const x = 25 + index * 45;
        const y =
          125 - (value - 50) * 1.8;

        return `${x},${y}`;
      })
      .join(" ");

    return (
      <>
        <Header
          eyebrow="Your progress"
          title="History & trends"
          subtitle="Small adjustments. Lasting habits."
        />

        <div className="segmented-tabs">
          {[
            "7 days",
            "30 days",
            "90 days",
          ].map((period) => (
            <button
              key={period}
              type="button"
              className={
                historyPeriod === period
                  ? "selected"
                  : ""
              }
              onClick={() =>
                setHistoryPeriod(period)
              }
            >
              {period}
            </button>
          ))}
        </div>

        <section className="dashboard-card history-card">
          <h2>
            Posture score
          </h2>

          <p className="muted-text">
            Demo history · Nov 6–12, 2026
          </p>

          <div className="score-row">
            <div>
              <strong>
                {posture.score}
              </strong>

              <span> / 100</span>

              <p className="muted-text">
                Daily average
              </p>
            </div>

            <span className="score-badge">
              +9 pts this week
            </span>
          </div>

          <div className="history-chart">
            <div className="chart-labels">
              <span>100</span>
              <span>75</span>
              <span>50</span>
            </div>

            <svg
              viewBox="0 0 320 150"
              preserveAspectRatio="none"
              aria-label="Demo posture score trend"
            >
              <line
                x1="25"
                y1="15"
                x2="305"
                y2="15"
              />

              <line
                x1="25"
                y1="70"
                x2="305"
                y2="70"
              />

              <line
                x1="25"
                y1="125"
                x2="305"
                y2="125"
              />

              <polyline points={points} />

              {chartValues.map(
                (value, index) => {
                  const x =
                    25 + index * 45;

                  const y =
                    125 -
                    (value - 50) * 1.8;

                  return (
                    <circle
                      key={index}
                      cx={x}
                      cy={y}
                      r="3"
                    />
                  );
                }
              )}
            </svg>
          </div>

          <div className="chart-days">
            {[
              "F",
              "S",
              "S",
              "M",
              "T",
              "W",
              "T",
            ].map((day, index) => (
              <div key={index}>
                <span>
                  {day}
                </span>

                <span>
                  {index + 6}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-card alerts-card">
          <h2>
            Recent alerts
          </h2>

          <p className="muted-text">
            Demo events
          </p>

          <div className="alert-item">
            <span className="alert-dot" />

            <div>
              <p className="alert-time">
                9:15 AM
              </p>

              <strong>
                Leaning forward
              </strong>

              <p className="muted-text">
                15 min · returned to balance
              </p>
            </div>
          </div>

          <div className="alert-item">
            <span className="alert-dot" />

            <div>
              <p className="alert-time">
                8:42 AM
              </p>

              <strong>
                Uneven seat pressure
              </strong>

              <p className="muted-text">
                8 min · returned to balance
              </p>
            </div>
          </div>
        </section>
      </>
    );
  }

  // ----------------------------------------
  // LEADERBOARD SCREEN
  // ----------------------------------------

  function LeaderboardScreen() {
    return (
      <>
        <Header
          eyebrow="Better together"
          title="Leaderboard"
          subtitle="Demo rankings · sample points"
        />

        <div className="segmented-tabs">
          {[
            "Friends",
            "Community",
          ].map((tab) => (
            <button
              key={tab}
              type="button"
              className={
                leaderboardTab === tab
                  ? "selected"
                  : ""
              }
              onClick={() =>
                setLeaderboardTab(tab)
              }
            >
              {tab}
            </button>
          ))}
        </div>

        <section className="leaderboard-summary">
          <div>
            <p className="section-eyebrow">
              YOUR POINTS
            </p>

            <strong>
              {posture.points}
            </strong>

            <span>
              +100 earned today
            </span>
          </div>

          <div>
            <strong>#3</strong>
            <span>in your circle</span>
          </div>
        </section>

        <section className="dashboard-card">
          <div className="card-title-row">
            <h2>
              {leaderboardTab === "Friends"
                ? "Your circle · 5 people"
                : "Community"}
            </h2>

            <span className="muted-text">
              POINTS
            </span>
          </div>

          {leaderboardTab === "Friends" ? (
            <div className="leaderboard-list">
              {friends.map(
                (friend, index) => (
                  <div
                    className={
                      friend.me
                        ? "leaderboard-person current-user"
                        : "leaderboard-person"
                    }
                    key={friend.name}
                  >
                    <span>
                      {index + 1}
                    </span>

                    <div>
                      <strong>
                        {friend.me
                          ? user?.name ||
                            friend.name
                          : friend.name}

                        {friend.me && (
                          <small className="you-badge">
                            You
                          </small>
                        )}
                      </strong>

                      <p className="muted-text">
                        {friend.streak}
                        -day streak
                      </p>
                    </div>

                    <strong className="person-points">
                      {friend.points}
                    </strong>
                  </div>
                )
              )}
            </div>
          ) : (
            <p className="muted-text community-message">
              Community rankings will be
              available when the backend
              is connected.
            </p>
          )}
        </section>

        <section className="dashboard-card invite-card">
          <div>
            <h2>
              Invite a friend
            </h2>

            <p className="muted-text">
              Build better habits together.
            </p>
          </div>

          <button
            type="button"
            className="invite-button"
            onClick={() => {
              const message =
                "Join me on Posture Monitoring!";

              if (navigator.share) {
                navigator
                  .share({
                    text: message,
                  })
                  .catch(() => {});
              } else if (
                navigator.clipboard
              ) {
                navigator.clipboard
                  .writeText(message)
                  .then(() =>
                    alert(
                      "Invitation text copied!"
                    )
                  )
                  .catch(() =>
                    alert(message)
                  );
              } else {
                alert(message);
              }
            }}
            aria-label="Invite a friend"
          >
            <Plus size={24} />
          </button>
        </section>
      </>
    );
  }

  // ----------------------------------------
  // LOGIN SCREEN
  // ----------------------------------------

  function LoginScreen() {
    return (
      <main className="auth-screen">
        <div className="auth-heading">
          <p className="eyebrow">
            YOUR POSTURE COMPANION
          </p>

          <h1>
            Welcome back
          </h1>

          <p>
            A little balance, every day.
          </p>
        </div>

        <form
          className="auth-card"
          onSubmit={handleLogin}
        >
          <label htmlFor="login-email">
            Email address
          </label>

          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">
            Password
          </label>

          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="forgot-link"
            onClick={() =>
              alert(
                "Password recovery will be added with the backend."
              )
            }
          >
            Forgot password?
          </button>

          {authError && (
            <p className="error-message">
              {authError}
            </p>
          )}

          <button
            className="primary-button"
            type="submit"
          >
            Log in
          </button>
        </form>

        <div className="new-account">
          <h2>New here?</h2>

          <p>
            Build healthier habits,
            one day at a time.
          </p>

          <button
            className="tonal-button"
            type="button"
            onClick={() => {
              setAuthError("");
              setEmail("");
              setPassword("");
              setScreen("register");
            }}
          >
            Create an account
          </button>

          <p className="privacy-note">
            Prototype accounts are stored
            locally on this browser.
          </p>
        </div>
      </main>
    );
  }

  // ----------------------------------------
  // REGISTRATION SCREEN
  // ----------------------------------------

  function RegisterScreen() {
    return (
      <main className="auth-screen">
        <button
          className="back-link"
          type="button"
          onClick={() => {
            setAuthError("");
            setPassword("");
            setScreen("login");
          }}
        >
          <ArrowLeft size={18} />
          Back to login
        </button>

        <div className="auth-heading">
          <p className="eyebrow">
            GET STARTED
          </p>

          <h1>
            Create your account
          </h1>

          <p>
            Start building healthier
            posture habits.
          </p>
        </div>

        <form
          className="auth-card"
          onSubmit={handleRegister}
        >
          <label htmlFor="register-name">
            Full name
          </label>

          <input
            id="register-name"
            type="text"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            placeholder="Enter your name"
            autoComplete="name"
            required
          />

          <label htmlFor="register-email">
            Email address
          </label>

          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">
            Password
          </label>

          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            placeholder="At least 8 characters"
            autoComplete="new-password"
            minLength={8}
            required
          />

          {authError && (
            <p className="error-message">
              {authError}
            </p>
          )}

          <button
            className="primary-button"
            type="submit"
          >
            Create account
          </button>
        </form>
      </main>
    );
  }

  // ----------------------------------------
  // SCREEN ROUTING
  // ----------------------------------------

  function renderScreen() {
    switch (screen) {
      case "live":
        return <LiveScreen />;

      case "home":
        return <HomeScreen />;

      case "explore":
        return <ExploreScreen />;

      case "leaderboard":
        return <LeaderboardScreen />;

      case "settings":
        return (
          <SettingsScreen
            user={user}
            onBack={() =>
              setScreen(previousScreen)
            }
            onLogout={handleLogout}
          />
        );

      default:
        return <LiveScreen />;
    }
  }

  if (screen === "login") {
    return LoginScreen();
  }

  if (screen === "register") {
    return RegisterScreen();
  }

  return (
    <div className="app-shell">
      <div className="app-content">
        {renderScreen()}
      </div>

      {screen !== "settings" && (
        <BottomNavigation />
      )}
    </div>
  );
}

export default App;
