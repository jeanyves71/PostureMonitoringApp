
import { Activity, CheckCircle2, Settings } from "lucide-react";
import "./DashboardScreen.css";

export default function DashboardScreen({ onSettings }) {
  const posture = {
    status: "Optimal",
    left: 48,
    right: 52,
    forwardTilt: 2,
    rightLean: 1,
    goodHours: 3,
    sittingHours: 4,
    streak: 7,
    points: 100,
  };

  const progress = Math.round(
    (posture.goodHours / posture.sittingHours) * 100
  );

  return (
    <div className="posture-dashboard">
      <header className="posture-header">
        <div>
          <p className="posture-greeting">Good morning, Mikołaj</p>
          <h1>Your posture</h1>
          <p className="posture-connection">
            <span className="posture-dot" />
            Cushion & back sensors connected
          </p>
        </div>

        <button
          className="posture-settings"
          onClick={onSettings}
          aria-label="Open settings"
        >
          <Settings size={21} />
        </button>
      </header>

      <main className="posture-content">
        <section className="posture-optimal">
          <CheckCircle2 size={23} />
          <div>
            <h2>Posture: {posture.status}</h2>
            <p>You're sitting in a balanced position.</p>
          </div>
        </section>

        <section className="posture-card">
          <div className="posture-card-header">
            <h2>Seat balance</h2>
            <span>Live</span>
          </div>

          <div className="posture-balance">
            <div>
              <strong>{posture.left}%</strong>
              <small>Left</small>
            </div>
            <div className="posture-right">
              <strong>{posture.right}%</strong>
              <small>Right</small>
            </div>
          </div>

          <div className="posture-bars">
            <div className="posture-bar-left" />
            <div className="posture-bar-right" />
          </div>

          <p className="posture-note">Evenly distributed</p>
        </section>

        <section className="posture-card">
          <h2>Trunk position</h2>
          <p className="posture-note">Within your optimal zone</p>

          <div className="posture-trunk">
            <div className="posture-diagram">
              <span className="diagram-back">Back</span>
              <span className="diagram-left">L</span>
              <span className="diagram-right">R</span>
              <div className="diagram-horizontal" />
              <div className="diagram-vertical" />
              <div className="diagram-circle">
                <span />
              </div>
              <span className="diagram-forward">Forward</span>
            </div>

            <div className="posture-angles">
              <div>
                <strong>{posture.forwardTilt}°</strong>
                <span>Forward tilt</span>
              </div>
              <div>
                <strong>{posture.rightLean}°</strong>
                <span>Right lean</span>
              </div>
            </div>
          </div>
        </section>

        <section className="posture-card">
          <h2>Today's posture time</h2>

          <div className="posture-time">
            <div
              className="posture-progress"
              style={{
                background: `conic-gradient(#1c8a80 ${progress}%, #34494f 0)`,
              }}
            >
              <div>{progress}%</div>
            </div>

            <div className="posture-time-details">
              <strong>{posture.goodHours}h</strong>
              <p>
                in good posture / {posture.sittingHours}h sitting
              </p>
              <span>
                {posture.streak}-day streak · +{posture.points} pts today
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
