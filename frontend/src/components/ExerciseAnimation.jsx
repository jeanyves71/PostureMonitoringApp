import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, CheckCircle2 } from "lucide-react";
import "./ExerciseAnimation.css";

const EXERCISES = {
  forward: {
    title: "Gentle chin tuck",
    subtitle: "Head and neck alignment",
    instruction: "Sit with your back supported and eyes level. Gently glide your head straight backward, making a small double-chin movement. Do not tip your chin up or down. Relax and repeat.",
    repetitions: "Try 5 comfortable repetitions",
    movement: "chin",
    direction: "Gently glide backward",
  },
  side: {
    title: "Seated side stretch",
    subtitle: "Gentle trunk mobility",
    instruction: "Sit with both feet supported. Raise one arm comfortably and lean a little to the opposite side, without twisting or forcing the movement. Return to the middle, then switch sides.",
    repetitions: "Try 3 comfortable stretches per side",
    movement: "side",
    direction: "Lean gently to the side",
  },
  slouch: {
    title: "Shoulder blade squeeze",
    subtitle: "Upper-back movement",
    instruction: "Sit tall but relaxed. With elbows comfortably bent, draw your shoulder blades gently toward each other without shrugging. Release and repeat.",
    repetitions: "Try 5 comfortable repetitions",
    movement: "shoulders",
    direction: "Draw shoulders gently back",
  },
  break: {
    title: "Stand and move",
    subtitle: "Break up prolonged sitting",
    instruction: "Move your feet under your knees, lean forward slightly, and stand using your legs and the chair arms if needed. Once upright, take a short walk at a comfortable pace.",
    repetitions: "Stand, then walk for a short break",
    movement: "stand",
    direction: "Rise slowly and comfortably",
  },
};

function Illustration({ movement, playing, cycle }) {
  return (
    <svg
      key={`${movement}-${cycle}`}
      className={`physio-illustration physio-${movement} ${playing ? "is-playing exercise-moving" : "is-paused exercise-paused"}`}
      viewBox="0 0 340 280"
      role="img"
      aria-label={`Illustrated ${movement} exercise with highlighted movement direction`}
    >
      <defs>
        <linearGradient id="physioSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0c6a5" />
          <stop offset="1" stopColor="#c99070" />
        </linearGradient>
        <linearGradient id="physioShirt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#87bfc1" />
          <stop offset="1" stopColor="#347d84" />
        </linearGradient>
        <marker id="physioArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#7ce0c4" />
        </marker>
      </defs>

      <path d="M24 242 H316" stroke="#446267" strokeWidth="2" />
      <g className="physio-chair">
        <path d="M110 127 V213 H214" fill="none" stroke="#708a8c" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M127 213 V242 M207 213 V242" stroke="#708a8c" strokeWidth="7" strokeLinecap="round" />
      </g>

      {movement === "stand" ? (
        <g className="physio-standing">
          <path d="M155 111 Q165 125 166 171" fill="none" stroke="url(#physioShirt)" strokeWidth="34" strokeLinecap="round" />
          <path d="M160 170 L142 235 M168 170 L195 235" fill="none" stroke="#3e5968" strokeWidth="19" strokeLinecap="round" />
          <path d="M142 235 H124 M195 235 H213" fill="none" stroke="#a6c3c7" strokeWidth="9" strokeLinecap="round" />
          <path d="M150 122 L124 168 M174 121 L202 167" fill="none" stroke="url(#physioSkin)" strokeWidth="13" strokeLinecap="round" />
          <path d="M164 95 V106" stroke="url(#physioSkin)" strokeWidth="14" strokeLinecap="round" />
          <ellipse cx="164" cy="71" rx="23" ry="29" fill="url(#physioSkin)" />
          <path d="M143 64 Q142 39 161 38 Q188 36 187 67 Q177 51 161 53 Q150 56 143 64" fill="#39434b" />
          <circle cx="184" cy="73" r="2" fill="#33464b" />
        </g>
      ) : movement === "chin" ? (
        <>
          <path d="M149 174 L205 174 L205 235" stroke="#3e5968" strokeWidth="22" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M205 235 H228" stroke="#a6c3c7" strokeWidth="9" strokeLinecap="round" />
          <path d="M148 170 Q142 142 147 111" fill="none" stroke="url(#physioShirt)" strokeWidth="39" strokeLinecap="round" />
          <path d="M151 121 L173 155 L181 169" stroke="url(#physioSkin)" strokeWidth="13" fill="none" strokeLinecap="round" />
          <g className="physio-chin-head">
            <path d="M149 112 L149 96" stroke="url(#physioSkin)" strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="153" cy="70" rx="25" ry="31" fill="url(#physioSkin)" />
            <path d="M130 68 Q126 39 148 36 Q178 33 179 66 Q170 51 152 51 Q138 54 130 68" fill="#39434b" />
            <path d="M176 75 L183 79 L175 84" fill="url(#physioSkin)" />
            <circle cx="175" cy="70" r="2.5" fill="#33464b" />
            <path d="M169 91 Q175 94 180 89" fill="none" stroke="#945f58" strokeWidth="1.5" />
          </g>
          <path d="M215 65 H185" stroke="#7ce0c4" strokeWidth="3" fill="none" markerEnd="url(#physioArrow)" strokeLinecap="round" />
          <text x="218" y="53" fill="#a9e7d7" fontSize="11" textAnchor="middle">BACK</text>
        </>
      ) : (
        <>
          <path d="M153 173 L208 173 L208 235" stroke="#3e5968" strokeWidth="22" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M208 235 H231" stroke="#a6c3c7" strokeWidth="9" strokeLinecap="round" />
          <g className="physio-upper">
            <path d="M153 170 Q149 140 153 113" fill="none" stroke="url(#physioShirt)" strokeWidth="40" strokeLinecap="round" />
            <path d="M154 113 V96" stroke="url(#physioSkin)" strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="154" cy="71" rx="24" ry="30" fill="url(#physioSkin)" />
            <path d="M132 64 Q130 39 153 39 Q181 39 178 66 Q165 51 149 53 Q138 56 132 64" fill="#39434b" />
            <circle cx="174" cy="72" r="2" fill="#33464b" />
            {movement === "side" ? (
              <g className="physio-side-arm">
                <path d="M156 118 Q171 92 177 66 L185 39" stroke="url(#physioSkin)" strokeWidth="13" strokeLinecap="round" fill="none" />
                <path d="M185 39 L191 29" stroke="url(#physioSkin)" strokeWidth="8" strokeLinecap="round" />
              </g>
            ) : (
              <g className="physio-shoulder-arms">
                <path d="M143 119 L118 145 L135 159" stroke="url(#physioSkin)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M164 119 L188 145 L174 159" stroke="url(#physioSkin)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </g>
            )}
          </g>
          {movement === "side" ? (
            <path d="M211 94 Q230 124 207 149" stroke="#7ce0c4" strokeWidth="3" strokeDasharray="5 5" fill="none" markerEnd="url(#physioArrow)" />
          ) : (
            <>
              <path d="M105 121 H128" stroke="#7ce0c4" strokeWidth="3" markerEnd="url(#physioArrow)" />
              <path d="M204 121 H179" stroke="#7ce0c4" strokeWidth="3" markerEnd="url(#physioArrow)" />
            </>
          )}
        </>
      )}

      {movement === "stand" && (
        <path d="M244 178 V103" stroke="#7ce0c4" strokeWidth="3" fill="none" markerEnd="url(#physioArrow)" />
      )}
      <text x="170" y="264" fill="#a9c6c4" fontSize="11" textAnchor="middle">
        Simplified movement illustration
      </text>
    </svg>
  );
}

export default function ExerciseAnimation({ exerciseId = "forward" }) {
  const exercise = EXERCISES[exerciseId] || EXERCISES.forward;
  const [playing, setPlaying] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    setPlaying(false);
    setCycle(0);
  }, [exerciseId]);

  function restart() {
    setCycle((value) => value + 1);
    setPlaying(true);
  }

  return (
    <div className="exercise-animation-card">
      <div className="exercise-animation-header">
        <div>
          <h3>{exercise.title}</h3>
          <p>{exercise.subtitle}</p>
        </div>
        <span className="exercise-demo-badge">Animated guide</span>
      </div>

      <div className="exercise-animation-stage">
        <Illustration movement={exercise.movement} playing={playing} cycle={cycle} />
      </div>

      <div className="exercise-direction">
        <span className="exercise-direction-arrow">→</span>
        <span>{exercise.direction}</span>
      </div>

      <div className="exercise-animation-controls">
        <button
          type="button"
          className="exercise-play-button"
          onClick={() => setPlaying((value) => !value)}
          aria-pressed={playing}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
          {playing ? "Pause" : "Play demonstration"}
        </button>
        <button
          type="button"
          className="exercise-restart-button"
          onClick={restart}
          aria-label="Restart demonstration"
          title="Restart demonstration"
        >
          <RotateCcw size={17} />
        </button>
      </div>

      <div className="exercise-instructions">
        <div className="exercise-instruction-title">
          <CheckCircle2 size={17} />
          <strong>How to perform it</strong>
        </div>
        <p>{exercise.instruction}</p>
        <span className="exercise-repetitions">{exercise.repetitions}</span>
      </div>

      <p className="exercise-safety-note">
        These are general movement demonstrations, not personalized treatment.
        Move within a comfortable range and stop if you feel pain or dizziness.
      </p>
    </div>
  );
}
