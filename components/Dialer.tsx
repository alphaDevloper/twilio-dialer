"use client";

import { useState, useCallback, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { DialPad } from "@/components/DialPad";
import { CallControls } from "@/components/CallControls";
import { CallStatusDisplay } from "@/components/CallStatus";
import { CallHistory, addCallRecord } from "@/components/CallHistory";
import { useTwilioDevice } from "@/hooks/useTwilioDevice";
import { isValidUSNumber, formatUSNumber } from "@/lib/validators";
import { PhoneCall, Wifi, WifiOff } from "lucide-react";

export function Dialer() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const {
    callStatus,
    isMuted,
    callDuration,
    isReady,
    error,
    makeCall,
    hangUp,
    toggleMute,
    sendDigit,
  } = useTwilioDevice();

  const [callStartTime, setCallStartTime] = useState<number | null>(null);
  const [lastCalledNumber, setLastCalledNumber] = useState("");

  // Check if the entered number is valid for calling
  const canCall =
    callStatus === "idle" && phoneNumber.replace(/\D/g, "").length >= 10;

  // Handle digit press from the keypad
  const handleDigitPress = useCallback(
    (digit: string) => {
      if (
        callStatus === "connected" ||
        callStatus === "ringing" ||
        callStatus === "connecting"
      ) {
        // Send DTMF during active call
        sendDigit(digit);
      } else {
        setPhoneNumber((prev) => prev + digit);
      }
    },
    [callStatus, sendDigit],
  );

  // Handle backspace
  const handleBackspace = useCallback(() => {
    setPhoneNumber((prev) => prev.slice(0, -1));
  }, []);

  // Handle making a call
  const handleCall = useCallback(async () => {
    const formattedNumber = formatUSNumber(phoneNumber);
    if (!isValidUSNumber(formattedNumber)) return;

    setLastCalledNumber(formattedNumber);
    setCallStartTime(Date.now());
    await makeCall(formattedNumber);
  }, [phoneNumber, makeCall]);

  // Record call when it ends
  useEffect(() => {
    if (callStatus === "disconnected" && lastCalledNumber) {
      addCallRecord({
        number: lastCalledNumber,
        status: "completed",
        duration: callDuration,
        timestamp: callStartTime || Date.now(),
      });
      setLastCalledNumber("");
      setCallStartTime(null);
    }
    if (callStatus === "error" && lastCalledNumber) {
      addCallRecord({
        number: lastCalledNumber,
        status: "failed",
        duration: 0,
        timestamp: callStartTime || Date.now(),
      });
      setLastCalledNumber("");
      setCallStartTime(null);
    }
  }, [callStatus, lastCalledNumber, callDuration, callStartTime]);

  // Handle redial from history
  const handleRedial = useCallback((number: string) => {
    setPhoneNumber(number);
  }, []);

  // Allow typing in the input field
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value.replace(/[^0-9+*#\-() ]/g, "");
      setPhoneNumber(value);
    },
    [],
  );

  // Handle keyboard Enter to call
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && canCall) {
        handleCall();
      }
    },
    [canCall, handleCall],
  );

  const isInCall =
    callStatus === "connecting" ||
    callStatus === "ringing" ||
    callStatus === "connected";

  return (
    <div className="relative">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-linear-to-b from-blue-100/40 via-transparent to-emerald-100/20 blur-xl" />

      <Card className="w-full max-w-md overflow-hidden border-slate-200 bg-white/80 shadow-xl shadow-slate-200/50 backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/20">
              <PhoneCall className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-slate-900">
                Twilio Dialer
              </h1>
              <p className="text-[10px] text-slate-400">
                Web-based Voice Client
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {isReady ? (
              <Wifi className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-red-400" />
            )}
            <span
              className={`text-[10px] ${isReady ? "text-emerald-500" : "text-red-400"}`}
            >
              {isReady ? "Online" : "Offline"}
            </span>
          </div>
        </div>

        {/* Call Status */}
        <div className="px-5 py-1.5">
          <CallStatusDisplay
            callStatus={callStatus}
            callDuration={callDuration}
            error={error}
          />
        </div>

        {/* Phone Number Input */}
        <div className="px-5 pb-2">
          <Input
            type="tel"
            placeholder="+1 (555) 123-4567"
            value={phoneNumber}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={isInCall}
            className="h-11 rounded-xl border-slate-200 bg-slate-50 text-center text-xl font-light tracking-wider text-slate-900 placeholder:text-slate-300 focus:border-blue-400 focus:ring-blue-200"
          />
        </div>

        {/* Dial Pad */}
        <div className="pb-2">
          <DialPad onDigitPress={handleDigitPress} disabled={false} />
        </div>

        {/* Call Controls */}
        <div className="pb-4">
          <CallControls
            callStatus={callStatus}
            isMuted={isMuted}
            isReady={isReady}
            canCall={canCall}
            onCall={handleCall}
            onHangUp={hangUp}
            onToggleMute={toggleMute}
            onBackspace={handleBackspace}
            hasDigits={phoneNumber.length > 0}
          />
        </div>

        {/* Call History */}
        <Separator className="bg-slate-100" />
        <CallHistory onRedial={handleRedial} />
      </Card>
    </div>
  );
}
