
import { useState, useEffect, useRef } from "react";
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
  Bluetooth, AlertCircle,
} from "lucide-react";

import SettingsScreen from "./screens/SettingsScreen";
import PostureTips from "./components/PostureTips";
import "./App.css";
import { DEMO_POSTURE, decodeSensorPacket, calculateCushionDistribution, getPostureStatus, getUpperBodyStatus } from "./sensorData";
import { connectDuoPosture, disconnectDuoPosture, calibrateDuoPosture } from "./bluetooth";
import "./LiveDashboard.css";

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

  const posture = DEMO_POSTURE;
  const [connection, setConnection] = useState("disconnected");
  const [packet, setPacket] = useState(null);
  const [deviceError, setDeviceError] = useState("");
  const [calibrationRequested, setCalibrationRequested] = useState(false);
  const lastPacket = useRef(0);
  const calibrationDeadline = useRef(0);
  const busy = useRef(false);
  const generation = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      if (lastPacket.current && Date.now() - lastPacket.current > 5000) {
        setPacket(null);
      }
      if (calibrationDeadline.current && Date.now() > calibrationDeadline.current) {
        calibrationDeadline.current = 0;
        setCalibrationRequested(false);
        setDeviceError("Calibration confirmation timed out. Please try again.");
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  function clearDevice() {
    lastPacket.current = 0;
    calibrationDeadline.current = 0;
    setPacket(null);
    setCalibrationRequested(false);
    setConnection("disconnected");
  }

  async function toggleDevice() {
    if (busy.current) return;
    busy.current = true;
    setDeviceError("");
    const attempt = ++generation.current;
    try {
      if (connection === "connected") {
        await disconnectDuoPosture();
        clearDevice();
      } else {
        setConnection("connecting");
        await connectDuoPosture(value => {
          if (generation.current !== attempt) return;
          const next = decodeSensorPacket(value);
          if (!next) return;
          lastPacket.current = Date.now();
          setPacket(next);
          if (next.calibrating) {
            calibrationDeadline.current = 0;
            setCalibrationRequested(false);
          }
        }, () => {
          if (generation.current === attempt) {
            generation.current++;
            clearDevice();
          }
        });
        if (generation.current === attempt) setConnection("connected");
        else await disconnectDuoPosture();
      }
    } catch (error) {
      clearDevice();
      setDeviceError(error?.message || "Bluetooth connection failed.");
    } finally {
      busy.current = false;
    }
  }

  async function requestCalibration() {
    if (calibrationRequested || packet?.calibrating) return;
    setDeviceError("");
    setCalibrationRequested(true);
    calibrationDeadline.current = Date.now() + 15000;
    try { await calibrateDuoPosture(); }
    catch (error) {
      calibrationDeadline.current = 0;
      setCalibrationRequested(false);
      setDeviceError(error?.message || "Calibration command failed.");
    }
  }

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
    generation.current++;
    disconnectDuoPosture().catch(() => {});
    clearDevice();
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
    const live = connection === "connected" ? packet : null;
    const ready = live && !calibrationRequested;
    const status = getPostureStatus(ready ? live : null);
    const distribution = calculateCushionDistribution(live);
    const upper = getUpperBodyStatus(ready ? live : null);
    const statusName = calibrationRequested ? "Calibration requested" : connection !== "connected" ? "Sensors disconnected" : status.name;
    const statusColor = calibrationRequested ? "#38bdf8" : status.color;
    const positions = [[50,38],[30,53],[70,53],[36,116],[64,116]];
    const individual = upper ? [upper.neck, upper.leftShoulder, upper.rightShoulder, upper.leftLowerBack, upper.rightLowerBack] : [];
    return (
      <div className="duo-live">
        {Header({eyebrow:"DUOPOSTURE", title:"Live monitoring", subtitle:"Real-time sensor monitoring"})}
        <section className="dashboard-card duo-card">
          <div className="duo-row"><Bluetooth size={18}/><strong>DuoPosture device</strong><span className="duo-spacer"/><span>{connection === "connected" ? "Connected" : connection === "connecting" ? "Connecting…" : "Disconnected"}</span><button className="duo-button" disabled={connection === "connecting"} onClick={toggleDevice}>{connection === "connected" ? "Disconnect" : "Connect"}</button></div>
          <div className="duo-row duo-calibration"><span>{calibrationRequested || live?.calibrating ? "Calibrating…" : live?.calibrated ? "Calibration completed" : "Calibration required"}</span><span className="duo-spacer"/><button className="duo-button" disabled={!live || calibrationRequested || live.calibrating} onClick={requestCalibration}>{live?.calibrated ? "Recalibrate" : "Calibrate"}</button></div>
          <p className="muted-text">Sit comfortably with all eight sensors fitted before calibration.</p>
          {deviceError && <p role="alert" className="duo-error">{deviceError}</p>}
        </section>
        <section className="dashboard-card duo-card"><h2>Current posture</h2><div className="duo-row" style={{color:statusColor}}>{ready && status.tier === 0 ? <CheckCircle2 size={25}/> : <AlertCircle size={25}/>}<div><strong>{statusName}</strong><p className="muted-text">{ready && status.tier === 0 ? "Within reference thresholds" : "Prototype monitoring · all sensors required"}</p></div></div></section>
        <section className="dashboard-card duo-card"><h2>Cushion distribution</h2><svg className="duo-cushion" viewBox="0 0 300 240" role="img" aria-label="Relative cushion sensor distribution"><rect x="25" y="5" width="250" height="225" rx="38" fill="#213b41" stroke="#36575d"/>{[[150,60,"Rear","rear"],[87,163,"Left thigh","left"],[213,163,"Right thigh","right"]].map(([x,y,label,key]) => <g key={key}><circle cx={x} cy={y} r="46" fill="#23595d"/><text x={x} y={y-7} fontSize="13" fill="#b8d7d8" textAnchor="middle">{label}</text><text x={x} y={y+18} fontSize="27" fontWeight="bold" fill="white" textAnchor="middle">{distribution ? `${Math.round(distribution[key])}%` : "—"}</text></g>)}</svg><p className="muted-text duo-center">Relative sensor signals · not calibrated pressure</p></section>
        <section className="dashboard-card duo-card"><h2>Upper-body monitoring</h2><div className="duo-row"><svg className="duo-body" viewBox="0 0 100 145" aria-label="Wearable sensor locations" role="img"><circle cx="50" cy="17" r="13" fill="#344c54" stroke="#55737a"/><path d="M43 30 V39 Q20 39 17 53 L5 98 L15 102 L29 65 L28 130 Q50 142 72 130 L71 65 L85 102 L95 98 L83 53 Q80 39 57 39 V30Z" fill="#344c54" stroke="#55737a"/>{positions.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="5" fill={individual[i]?.color || "#64748b"}/>)}</svg><div className="duo-upper">{[["Neck",upper?.neck],["Shoulders",upper?.shoulders],["Lower back",upper?.lowerBack]].map(([label,result])=><div className="duo-row" key={label}><span>{label}</span><span className="duo-spacer"/><span style={{color:result?.color || "#94a3b8"}}>{result ? result.name === "Optimal posture" ? "Normal" : result.name : "—"}</span></div>)}</div></div></section>
        <section className="dashboard-card duo-card"><h2>Today's posture time</h2><p className="muted-text">Session tracking not yet available.</p></section>
        <PostureTips />
      </div>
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
          subtitle="Demo statistics · not recorded measurements"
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
          subtitle="Demo history · not recorded measurements"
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
        return LiveScreen();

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
        return LiveScreen();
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
  BottomNavigation()
)}
    </div>
  );
}

export default App;
