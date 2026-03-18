"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Device, Call } from "@twilio/voice-sdk";

export type CallStatus =
  | "idle"
  | "connecting"
  | "ringing"
  | "connected"
  | "disconnected"
  | "error";

interface UseTwilioDeviceReturn {
  callStatus: CallStatus;
  isMuted: boolean;
  callDuration: number;
  isReady: boolean;
  error: string | null;
  makeCall: (to: string) => Promise<void>;
  hangUp: () => void;
  toggleMute: () => void;
  sendDigit: (digit: string) => void;
}

export function useTwilioDevice(): UseTwilioDeviceReturn {
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deviceRef = useRef<Device | null>(null);
  const callRef = useRef<Call | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tokenRefreshRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch token from our API
  const fetchToken = useCallback(async (): Promise<string> => {
    const response = await fetch("/api/token");
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to fetch token");
    }
    const data = await response.json();
    return data.token;
  }, []);

  // Start the call duration timer
  const startTimer = useCallback(() => {
    setCallDuration(0);
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  }, []);

  // Stop the call duration timer
  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Initialize Twilio Device
  const initDevice = useCallback(async () => {
    try {
      setError(null);
      const token = await fetchToken();

      if (deviceRef.current) {
        deviceRef.current.destroy();
      }

      const device = new Device(token, {
        logLevel: 1,
        codecPreferences: [Call.Codec.Opus, Call.Codec.PCMU],
        edge: "ashburn",
      });

      device.on("registered", () => {
        setIsReady(true);
        setError(null);
      });

      device.on("error", async (twilioError) => {
        console.error("Twilio Device error:", twilioError);
        setError(twilioError.message || "Device error occurred");
        // Don't change callStatus for device-level errors — only call errors should affect it

        if (twilioError.code === 20104) {
          console.log("Token expired, reinitializing device...");
          setIsReady(false);
          await initDevice();
        }
      });

      device.on("tokenWillExpire", async () => {
        try {
          const newToken = await fetchToken();
          device.updateToken(newToken);
        } catch (err) {
          console.error("Failed to refresh token:", err);
        }
      });

      await device.register();
      deviceRef.current = device;

      // Schedule token refresh every 50 minutes (before 1hr expiry)
      tokenRefreshRef.current = setTimeout(
        async () => {
          try {
            const newToken = await fetchToken();
            device.updateToken(newToken);
          } catch (err) {
            console.error("Token refresh failed:", err);
          }
        },
        50 * 60 * 1000,
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to initialize";
      setError(message);
      console.error("Device init error:", err);
    }
  }, [fetchToken]);

  // Initialize device on mount
  useEffect(() => {
    initDevice();

    return () => {
      if (deviceRef.current) {
        deviceRef.current.destroy();
        deviceRef.current = null;
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (tokenRefreshRef.current) {
        clearTimeout(tokenRefreshRef.current);
      }
    };
  }, [initDevice]);

  // Make an outbound call
  const makeCall = useCallback(
    async (to: string) => {
      if (!deviceRef.current || callRef.current) return;

      try {
        setError(null);
        setCallStatus("connecting");
        setIsMuted(false);
        setCallDuration(0);

        const call = await deviceRef.current.connect({
          params: { To: to },
        });

        callRef.current = call;

        call.on("ringing", () => {
          setCallStatus("ringing");
        });

        call.on("accept", () => {
          setCallStatus("connected");
          startTimer();
        });

        call.on("disconnect", () => {
          setCallStatus("disconnected");
          stopTimer();
          callRef.current = null;
          setIsMuted(false);

          // Reset to idle after a brief pause
          setTimeout(() => setCallStatus("idle"), 2000);
        });

        call.on("cancel", () => {
          setCallStatus("disconnected");
          stopTimer();
          callRef.current = null;
          setIsMuted(false);
          setTimeout(() => setCallStatus("idle"), 2000);
        });

        call.on("reject", () => {
          setCallStatus("disconnected");
          stopTimer();
          callRef.current = null;
          setIsMuted(false);
          setTimeout(() => setCallStatus("idle"), 2000);
        });

        call.on("error", (callError) => {
          console.error("Call error:", callError);
          setCallStatus("error");
          setError(callError.message || "Call failed");
          stopTimer();
          callRef.current = null;
          setIsMuted(false);
          // Reset to idle after brief pause so user can try again
          setTimeout(() => setCallStatus("idle"), 3000);
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to make call";
        setError(message);
        setCallStatus("error");
        console.error("Make call error:", err);
        // Reset to idle so user can retry
        setTimeout(() => setCallStatus("idle"), 3000);
      }
    },
    [startTimer, stopTimer],
  );

  // Hang up the current call
  const hangUp = useCallback(() => {
    if (callRef.current) {
      callRef.current.disconnect();
    }
  }, []);

  // Toggle mute on/off
  const toggleMute = useCallback(() => {
    if (callRef.current) {
      const newMuted = !callRef.current.isMuted();
      callRef.current.mute(newMuted);
      setIsMuted(newMuted);
    }
  }, []);

  // Send DTMF digit during an active call
  const sendDigit = useCallback((digit: string) => {
    if (callRef.current) {
      callRef.current.sendDigits(digit);
    }
  }, []);

  return {
    callStatus,
    isMuted,
    callDuration,
    isReady,
    error,
    makeCall,
    hangUp,
    toggleMute,
    sendDigit,
  };
}
