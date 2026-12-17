import { BleClient } from "@capacitor-community/bluetooth-le";

export const SERVICE_UUID =
  "7b120001-6e24-4d81-9a31-102030405060";

export const DATA_UUID =
  "7b120002-6e24-4d81-9a31-102030405060";

export const COMMAND_UUID =
  "7b120003-6e24-4d81-9a31-102030405060";

let connectedDeviceId = null;
let connecting = false;

// Initialize Bluetooth
export async function initializeBluetooth() {
  await BleClient.initialize({
    androidNeverForLocation: true,
  });
}

// Find and connect to DuoPosture
export async function connectDuoPosture(
  onData,
  onDisconnected
) {
  if (connecting || connectedDeviceId) {
    throw new Error("Connection already active.");
  }

  connecting = true;
  let deviceId = null;

  try {
    await initializeBluetooth();

    const device = await BleClient.requestDevice({
      services: [SERVICE_UUID],
    });

    deviceId = device.deviceId;

    await BleClient.connect(deviceId, () => {
      if (connectedDeviceId === deviceId) {
        connectedDeviceId = null;
        onDisconnected?.();
      }
    });

    connectedDeviceId = deviceId;

    // Receive sensor readings continuously
    await BleClient.startNotifications(
      deviceId,
      SERVICE_UUID,
      DATA_UUID,
      (value) => {
        if (connectedDeviceId === deviceId) {
          onData?.(value);
        }
      }
    );

    return device;
  } catch (error) {
    connectedDeviceId = null;

    if (deviceId) {
      try {
        await BleClient.disconnect(deviceId);
      } catch {
        // Device may already be disconnected
      }
    }

    throw error;
  } finally {
    connecting = false;
  }
}

// Disconnect from Arduino
export async function disconnectDuoPosture() {
  const deviceId = connectedDeviceId;

  if (!deviceId) return;

  try {
    await BleClient.stopNotifications(
      deviceId,
      SERVICE_UUID,
      DATA_UUID
    );
  } finally {
    try {
      await BleClient.disconnect(deviceId);
    } finally {
      connectedDeviceId = null;
    }
  }
}

// Send a command to Arduino
export async function sendCommand(command) {
  if (!connectedDeviceId) {
    throw new Error("DuoPosture is not connected.");
  }

  if (typeof command !== "string" ||
      command.length !== 1) {
    throw new Error("Invalid command.");
  }

  const data = new DataView(new ArrayBuffer(1));

  data.setUint8(0, command.charCodeAt(0));

  await BleClient.write(
    connectedDeviceId,
    SERVICE_UUID,
    COMMAND_UUID,
    data
  );
}

// Request personal posture calibration
export async function calibrateDuoPosture() {
  await sendCommand("c");
}

// Check connection status
export function isDuoPostureConnected() {
  return connectedDeviceId !== null;
}