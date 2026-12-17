// DuoPosture sensor data model

export const SENSOR_NAMES = [
  "Neck",
  "Left shoulder",
  "Right shoulder",
  "Left lower back",
  "Right lower back",
  "Left thigh",
  "Right thigh",
  "Rear",
];

export const POSTURE_LEVELS = [
  {
    name: "Optimal posture",
    color: "#22c55e",
  },
  {
    name: "Micro-shift",
    color: "#84cc16",
  },
  {
    name: "Mild slouch",
    color: "#eab308",
  },
  {
    name: "Moderate slouch",
    color: "#f97316",
  },
  {
    name: "Severe slouch",
    color: "#ef4444",
  },
];

// Temporary data for compatibility with the old dashboard.
// These values must not be used for live monitoring.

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

// Initial application state

export const INITIAL_SENSOR_STATE = {
  mode: "disconnected",
  cushionConnected: false,
  wearableConnected: false,
  readings: null,
  calibrated: false,
  calibrating: false,
  pending: false,
};

// Decode the 20-byte Arduino Bluetooth packet

export function decodeSensorPacket(data) {
  if (!(data instanceof DataView)) {
    return null;
  }

  if (data.byteLength !== 20) {
    console.warn("Invalid sensor packet length");
    return null;
  }

  const readings = [];
  const tiers = [];

  // Bytes 0–15: eight raw sensor readings

  for (let i = 0; i < 8; i++) {
    readings.push(
      data.getUint16(i * 2, true)
    );
  }

  // Bytes 16–18: eight packed posture tiers

  const packedTiers =
    data.getUint8(16) |
    (data.getUint8(17) << 8) |
    (data.getUint8(18) << 16);

  for (let i = 0; i < 8; i++) {
    const tier = (packedTiers >> (i * 3)) & 0x07;

    if (tier > 4) {
      console.warn("Invalid posture tier");
      return null;
    }

    tiers.push(tier);
  }

  // Byte 19: monitoring flags

  const flags = data.getUint8(19);

  const calibrated = Boolean(flags & 0x01);
  const pending = Boolean(flags & 0x02);
  const calibrating = Boolean(flags & 0x04);

  // Organize all eight sensors

  const sensors = SENSOR_NAMES.map((name, index) => ({
    id: index + 1,
    name,
    value: readings[index],
    tier: tiers[index],
  }));

  // Highest confirmed individual sensor tier

  const overallTier =
    calibrated && !calibrating
      ? Math.max(...tiers)
      : null;

  return {
    sensors,
    readings,
    tiers,
    calibrated,
    calibrating,
    pending,
    overallTier,

    neck: readings[0],
    leftShoulder: readings[1],
    rightShoulder: readings[2],
    leftLowerBack: readings[3],
    rightLowerBack: readings[4],
    leftThigh: readings[5],
    rightThigh: readings[6],
    rear: readings[7],

    timestamp: Date.now(),
  };
}

// Calculate relative cushion sensor distribution

export function calculateCushionDistribution(packet) {
  if (!packet) {
    return null;
  }

  const left = packet.leftThigh;
  const right = packet.rightThigh;
  const rear = packet.rear;

  if (
    ![left, right, rear].every(
      value => Number.isFinite(value) && value >= 0
    )
  ) {
    return null;
  }

  const total = left + right + rear;

  if (total === 0) {
    return null;
  }

  return {
    left: (left / total) * 100,
    right: (right / total) * 100,
    rear: (rear / total) * 100,
  };
}

// Get the current posture status

export function getPostureStatus(packet) {
  if (!packet) {
    return {
      name: "Waiting for sensor data",
      color: "#94a3b8",
      tier: null,
    };
  }

  if (packet.calibrating) {
    return {
      name: "Calibrating...",
      color: "#38bdf8",
      tier: null,
    };
  }

  if (!packet.calibrated) {
    return {
      name: "Calibration required",
      color: "#eab308",
      tier: null,
    };
  }

  if (packet.pending && packet.overallTier === 0) {
    return {
      name: "Evaluating posture...",
      color: "#eab308",
      tier: null,
    };
  }

  const tier = packet.overallTier;

  if (!Number.isInteger(tier) || tier < 0 || tier > 4) {
    return {
      name: "Posture unavailable",
      color: "#94a3b8",
      tier: null,
    };
  }

  return {
    ...POSTURE_LEVELS[tier],
    tier,
  };
}

// Get individual upper-body monitoring results

export function getUpperBodyStatus(packet) {
  if (!packet || !packet.calibrated || packet.calibrating) {
    return null;
  }

  return {
    neck: POSTURE_LEVELS[packet.tiers[0]],

    leftShoulder: POSTURE_LEVELS[packet.tiers[1]],

    rightShoulder: POSTURE_LEVELS[packet.tiers[2]],

    leftLowerBack: POSTURE_LEVELS[packet.tiers[3]],

    rightLowerBack: POSTURE_LEVELS[packet.tiers[4]],

    shoulders: POSTURE_LEVELS[
      Math.max(packet.tiers[1], packet.tiers[2])
    ],

    lowerBack: POSTURE_LEVELS[
      Math.max(packet.tiers[3], packet.tiers[4])
    ],
  };
}

// Compatibility with existing sensor data imports

export function normalizeSensorReadings(raw) {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const fields = [
    "left",
    "center",
    "right",
    "forwardTilt",
    "rightLean",
    "neck",
    "leftShoulder",
    "rightShoulder",
    "leftLowerBack",
    "rightLowerBack",
    "leftThigh",
    "rightThigh",
    "rear",
  ];

  const result = {};

  for (const field of fields) {
    const value = raw[field];

    result[field] =
      typeof value === "number" &&
      Number.isFinite(value)
        ? value
        : null;
  }

  return result;
}