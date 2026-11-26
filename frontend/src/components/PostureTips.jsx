
import { useState } from "react";
import {
  Lightbulb,
  ChevronDown,
  ChevronRight,
  MoveUpRight,
  Scale,
  Accessibility,
  Timer,
  CheckCircle2,
  PlayCircle,
} from "lucide-react";

import ExerciseAnimation from "./ExerciseAnimation";
import "./PostureTips.css";

const postureTips = [
  {
    id: "forward",
    title: "Leaning forward",
    description: "Your upper body is leaning too far forward.",
    correction:
      "Sit back against your chair, bring your screen closer to eye level, and keep your shoulders relaxed.",
    icon: MoveUpRight,
  },
  {
    id: "side",
    title: "Leaning to one side",
    description: "Your weight is unevenly distributed.",
    correction:
      "Recenter your body over the chair and place both feet comfortably on the floor.",
    icon: Scale,
  },
  {
    id: "slouch",
    title: "Slouching",
    description: "Your back is rounded and your shoulders are dropping.",
    correction:
      "Sit with your back supported, relax your shoulders, and avoid forcing your spine into a rigid position.",
    icon: Accessibility,
  },
  {
    id: "break",
    title: "Sitting too long",
    description: "You have been sitting for an extended period.",
    correction:
      "Stand up, walk briefly, and change position regularly.",
    icon: Timer,
  },
];

export default function PostureTips() {
  const [selectedTip, setSelectedTip] = useState(null);
  const [activeExercise, setActiveExercise] = useState(null);

  function toggleTip(id) {
    setSelectedTip((current) => current === id ? null : id);
    setActiveExercise(null);
  }

  function toggleExercise(id) {
    setActiveExercise((current) => current === id ? null : id);
  }

  return (
    <section className="posture-tips-section">
      <div className="posture-tips-heading">
        <div className="posture-tips-heading-left">
          <Lightbulb size={19} />
          <h2>Posture correction tips</h2>
        </div>

        <span className="posture-tips-label">
          Guidance
        </span>
      </div>

      <p className="posture-tips-intro">
        Select a posture problem to learn how to correct
        it and watch an animated exercise.
      </p>

      <div className="posture-tips-list">
        {postureTips.map((tip) => {
          const Icon = tip.icon;
          const isOpen = selectedTip === tip.id;
          const showExercise = activeExercise === tip.id;

          return (
            <div
              className={`posture-tip-card ${
                isOpen ? "posture-tip-open" : ""
              }`}
              key={tip.id}
            >
              <button
                type="button"
                className="posture-tip-button"
                onClick={() => toggleTip(tip.id)}
                aria-expanded={isOpen}
              >
                <div className="posture-tip-name">
                  <Icon size={19} />
                  <span>{tip.title}</span>
                </div>

                {isOpen ? (
                  <ChevronDown size={18} />
                ) : (
                  <ChevronRight size={18} />
                )}
              </button>

              {isOpen && (
                <div className="posture-tip-details">
                  <p className="posture-tip-description">
                    {tip.description}
                  </p>

                  <div className="posture-tip-correction">
                    <div className="posture-tip-correction-title">
                      <CheckCircle2 size={17} />
                      <strong>How to correct it</strong>
                    </div>

                    <p>{tip.correction}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExercise(tip.id)}
                    aria-expanded={showExercise}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      width: "100%",
                      marginTop: "12px",
                      padding: "12px",
                      background: "#28544d",
                      color: "#ffffff",
                      border: "1px solid #428e83",
                      borderRadius: "10px",
                      fontSize: "12px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    <PlayCircle size={18} />
                    {showExercise
                      ? "Hide exercise"
                      : "Watch exercise"}
                  </button>

                  {showExercise && (
                    <ExerciseAnimation exerciseId={tip.id} />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="posture-tips-footer">
        General ergonomic guidance. Change position
        regularly and choose a comfortable, supported
        sitting posture.
      </p>
    </section>
  );
}
