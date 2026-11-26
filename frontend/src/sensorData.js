
 // DuoPosture sensor data model.
 // The app starts in demo mode until a real hardware connection is implemented.

export const DEMO_POSTURE = {
  left: 48,
  right: 52,
  forwardTilt: 2,
  rightLean: 1,
  goodHours: 3,
  sittingHours: 4,
  score: 77,
  streak: 7,
  points: 700,
};

export const INITIAL_SENSOR_STATE = {
  mode: "demo", // "demo" or "live"
  cushionConnected: false,
  wearableConnected: false,
  readings: null,
};

// Use this when actual sensor readings arrive later.
// Missing values remain missing: never substitute demo values for live data.
export function normalizeSensorReadings(raw) {
  if (!raw || typeof raw !== "object") return null;

  const fields = [
    "left",
    "center",
    "right",
    "forwardTilt",
    "rightLean",
  ];

  const result = {};

  for (const field of fields) {
    const value = raw[field];

    result[field] =
      typeof value === "number" && Number.isFinite(value)
        ? value
        : null;
  }

  return result;
}
