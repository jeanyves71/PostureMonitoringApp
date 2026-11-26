
import { useState } from "react";
import {
  Settings,
  Plus,
  X,
  Copy,
  Check,
} from "lucide-react";
import "./LeaderboardScreen.css";

const friends = [
  { id: 1, name: "@maya", points: 900, streak: 9 },
  { id: 2, name: "@jordan", points: 800, streak: 8 },
  { id: 3, name: "@Juan", points: 700, streak: 7, you: true },
  { id: 4, name: "@sam", points: 600, streak: 6 },
  { id: 5, name: "@quinn", points: 500, streak: 5 },
];

const community = [
  { id: 1, name: "@alex", points: 1500, streak: 15 },
  { id: 2, name: "@maya", points: 1200, streak: 12 },
  { id: 3, name: "@jordan", points: 1100, streak: 11 },
  { id: 4, name: "@Juan", points: 700, streak: 7, you: true },
  { id: 5, name: "@sam", points: 600, streak: 6 },
];

export default function LeaderboardScreen({ onSettings }) {
  const [activeTab, setActiveTab] = useState("friends");
  const [showInvite, setShowInvite] = useState(false);
  const [copied, setCopied] = useState(false);

  const players =
    activeTab === "friends" ? friends : community;

  const yourRank =
    players.findIndex((player) => player.you) + 1;

  async function handleCopy() {
    const inviteText =
      "Join me on Posture Monitoring! Let's build better posture habits together.";

    try {
      await navigator.clipboard.writeText(inviteText);
      setCopied(true);
    } catch {
      setCopied(false);
      alert("Copy is unavailable. Please copy the invitation manually.");
    }
  }

  return (
    <main className="leaderboard-screen">
      <header className="leaderboard-header">
        <div>
          <p className="leaderboard-eyebrow">
            Better together
          </p>
          <h1>Leaderboard</h1>
          <p className="leaderboard-subtitle">
            All-time points · updated just now
          </p>
        </div>

        <button
          className="leaderboard-settings"
          type="button"
          onClick={onSettings}
          aria-label="Open settings"
        >
          <Settings size={20} />
        </button>
      </header>

      {/* Friends / Community tabs */}
      <div className="leaderboard-tabs">
        <button
          type="button"
          className={activeTab === "friends" ? "active" : ""}
          onClick={() => setActiveTab("friends")}
        >
          Friends
        </button>

        <button
          type="button"
          className={activeTab === "community" ? "active" : ""}
          onClick={() => setActiveTab("community")}
        >
          Community
        </button>
      </div>

      {/* Your points */}
      <section className="leaderboard-points-card">
        <div>
          <span className="leaderboard-small-label">
            YOUR POINTS
          </span>
          <strong>700</strong>
          <p>+100 earned today</p>
        </div>

        <div>
          <strong>#{yourRank}</strong>
          <p>
            {activeTab === "friends"
              ? "in your circle"
              : "in the community"}
          </p>
        </div>
      </section>

      {/* Rankings */}
      <section className="leaderboard-ranking-card">
        <div className="leaderboard-card-heading">
          <h2>
            {activeTab === "friends"
              ? "Your circle · 5 people"
              : "Community · Top 5"}
          </h2>
          <span>POINTS</span>
        </div>

        <div className="leaderboard-players">
          {players.map((player, index) => (
            <div
              key={player.id}
              className={
                "leaderboard-player " +
                (player.you ? "leaderboard-you" : "")
              }
            >
              <span className="leaderboard-rank">
                {index + 1}
              </span>

              <div className="leaderboard-player-info">
                <div className="leaderboard-player-name">
                  <span>{player.name}</span>
                  {player.you && (
                    <span className="leaderboard-you-label">
                      You
                    </span>
                  )}
                </div>

                <p>{player.streak}-day streak</p>
              </div>

              <strong className="leaderboard-player-points">
                {player.points}
              </strong>
            </div>
          ))}
        </div>
      </section>

      {/* Invite a friend */}
      <section className="leaderboard-invite-card">
        <div>
          <h2>Invite a friend</h2>
          <p>Build better habits together.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCopied(false);
            setShowInvite(true);
          }}
          aria-label="Invite a friend"
        >
          <Plus size={23} />
        </button>
      </section>

      {/* Invitation modal */}
      {showInvite && (
        <div
          className="leaderboard-modal-overlay"
          onClick={() => setShowInvite(false)}
        >
          <div
            className="leaderboard-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-heading"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="leaderboard-modal-heading">
              <h2 id="invite-heading">Invite a friend</h2>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <p>
              Invite your friends to build better posture
              habits and track progress together.
            </p>

            <button
              type="button"
              className="leaderboard-copy-button"
              onClick={handleCopy}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? "Invitation copied" : "Copy invitation"}
            </button>

            <button
              type="button"
              className="leaderboard-close-button"
              onClick={() => setShowInvite(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
