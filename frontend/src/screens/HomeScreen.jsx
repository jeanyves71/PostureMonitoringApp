
import { Check, CheckCircle2 } from "lucide-react";
import "./HomeScreen.css";

export default function HomeScreen() {
  // Sample data until the backend and sensors are connected.
  const streak = 7;
  const totalPoints = 700;
  const completedHours = 3;
  const goalHours = 3;

  const week = [
    { day: "6", complete: true },
    { day: "7", complete: true },
    { day: "8", complete: true },
    { day: "9", complete: true },
    { day: "10", complete: true },
    { day: "11", complete: true },
    { day: "12", complete: true },
  ];

  const progress = Math.min(
    (completedHours / goalHours) * 100,
    100
  );

  return (
    <main className="streak-screen">
      <header className="streak-header">
        <p className="streak-eyebrow">
          A little better, every day
        </p>
        <h1>Your streak</h1>
        <p className="streak-subtitle">
          Healthy habits, at your pace.
        </p>
      </header>

      <section className="streak-current-card">
        <p className="streak-section-label">
          CURRENT STREAK
        </p>

        <div className="streak-current-content">
          <div className="streak-count">
            <strong>{streak}</strong>
            <span>days in a row</span>
          </div>

          <CheckCircle2
            className="streak-large-check"
            size={48}
            strokeWidth={1.8}
          />
        </div>

        <p className="streak-complete">
          Today complete · +100 points
        </p>
      </section>

      <section className="streak-card">
        <div className="streak-card-heading">
          <h2>Your week</h2>
          <span>Nov 6–12</span>
        </div>

        <div className="streak-week">
          {week.map((item) => (
            <div className="streak-day" key={item.day}>
              <div className="streak-day-circle">
                {item.complete && <Check size={15} />}
              </div>
              <span>{item.day}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="streak-card streak-goal-card">
        <div className="streak-card-heading">
          <h2>Today's goal</h2>
          <strong>
            {completedHours}h / {goalHours}h
          </strong>
        </div>

        <div className="streak-progress-track">
          <div
            className="streak-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p>
          Good posture accumulated throughout the day.
        </p>
        <p className="streak-goal-note">
          Take breaks. No need to sit longer.
        </p>
      </section>

      <section className="streak-card streak-points-card">
        <h2>{totalPoints} total points</h2>
        <p>Earn 100 points once per day at 3h.</p>
        <p>Days reset at midnight in your time zone.</p>
        <p>A missed day resets your streak, not points.</p>
      </section>
    </main>
  );
}
