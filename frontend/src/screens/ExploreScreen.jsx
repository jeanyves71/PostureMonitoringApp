
import { useState } from "react";
import { Settings } from "lucide-react";
import "./ExploreScreen.css";

const trends = {
  "7 days": {
    dates: ["6", "7", "8", "9", "10", "11", "12"],
    days: ["F", "S", "S", "M", "T", "W", "T"],
    scores: [70, 77, 75, 83, 80, 91, 87],
    average: 77,
    change: "+9 pts this week",
    period: "Nov 6–12, 2026",
  },
  "30 days": {
    dates: ["14", "19", "24", "29", "3", "8", "12"],
    days: ["O", "O", "O", "O", "N", "N", "N"],
    scores: [59, 65, 68, 72, 75, 81, 87],
    average: 73,
    change: "+12 pts this month",
    period: "Oct 14 – Nov 12, 2026",
  },
  "90 days": {
    dates: ["Aug", "Aug", "Sep", "Sep", "Oct", "Oct", "Nov"],
    days: ["14", "28", "11", "25", "9", "23", "12"],
    scores: [52, 60, 58, 68, 72, 80, 87],
    average: 68,
    change: "+20 pts in 90 days",
    period: "Aug 15 – Nov 12, 2026",
  },
};

const recentAlerts = [
  {
    time: "9:15 AM",
    title: "Leaning forward",
    duration: "15 min · returned to balance",
  },
  {
    time: "8:42 AM",
    title: "Uneven seat pressure",
    duration: "8 min · returned to balance",
  },
];

function TrendChart({ scores, days, dates }) {
  const width = 320;
  const height = 150;
  const left = 30;
  const right = 10;
  const top = 12;
  const bottom = 35;

  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const x = (index) =>
    left + (index / (scores.length - 1)) * plotWidth;

  const y = (score) =>
    top + ((100 - score) / 50) * plotHeight;

  const points = scores
    .map((score, index) => `${x(index)},${y(score)}`)
    .join(" ");

  return (
    <svg
      className="explore-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Posture score trend chart"
    >
      {[100, 75, 50].map((value) => (
        <g key={value}>
          <line
            x1={left}
            x2={width - right}
            y1={y(value)}
            y2={y(value)}
            stroke="#34494f"
            strokeWidth="1"
          />
          <text
            x="0"
            y={y(value) + 4}
            fill="#91a8aa"
            fontSize="11"
          >
            {value}
          </text>
        </g>
      ))}

      <polyline
        points={points}
        fill="none"
        stroke="#16877f"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {scores.map((score, index) => (
        <circle
          key={index}
          cx={x(index)}
          cy={y(score)}
          r="2.5"
          fill="#16877f"
        />
      ))}

      {dates.map((date, index) => (
        <g key={index}>
          <text
            x={x(index)}
            y={height - 18}
            fill="#a5b9bb"
            fontSize="10"
            textAnchor="middle"
          >
            {days[index]}
          </text>
          <text
            x={x(index)}
            y={height - 3}
            fill="#a5b9bb"
            fontSize="10"
            textAnchor="middle"
          >
            {date}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function ExploreScreen({ onSettings }) {
  const [selectedPeriod, setSelectedPeriod] =
    useState("7 days");

  const data = trends[selectedPeriod];

  return (
    <main className="explore-screen">
      <header className="explore-header">
        <div>
          <p className="explore-eyebrow">
            Your progress
          </p>
          <h1>History & trends</h1>
          <p className="explore-subtitle">
            Small adjustments. Lasting habits.
          </p>
        </div>

        <button
          type="button"
          className="explore-settings"
          onClick={onSettings}
          aria-label="Open settings"
        >
          <Settings size={20} />
        </button>
      </header>

      <div
        className="explore-period-tabs"
        role="group"
        aria-label="Select history period"
      >
        {Object.keys(trends).map((period) => (
          <button
            key={period}
            type="button"
            className={
              selectedPeriod === period ? "active" : ""
            }
            onClick={() => setSelectedPeriod(period)}
          >
            {period}
          </button>
        ))}
      </div>

      <section className="explore-card">
        <div className="explore-card-heading">
          <h2>Posture score</h2>
          <span>{data.period}</span>
        </div>

        <div className="explore-score-row">
          <div>
            <div className="explore-score">
              <strong>{data.average}</strong>
              <span>/ 100</span>
            </div>
            <p>Daily average</p>
          </div>

          <span className="explore-change">
            {data.change}
          </span>
        </div>

        <TrendChart
          scores={data.scores}
          days={data.days}
          dates={data.dates}
        />
      </section>

      <section className="explore-card explore-alerts">
        <div className="explore-card-heading">
          <h2>Recent alerts</h2>
          <span>Today</span>
        </div>

        {recentAlerts.map((alert, index) => (
          <div className="explore-alert" key={index}>
            <div className="explore-alert-dot" />

            <div className="explore-alert-content">
              <span className="explore-alert-time">
                {alert.time}
              </span>
              <h3>{alert.title}</h3>
              <p>{alert.duration}</p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
