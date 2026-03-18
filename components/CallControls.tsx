"use client";

import { Button } from "@/components/ui/button";
import { Phone, PhoneOff, Mic, MicOff, Delete } from "lucide-react";
import type { CallStatus } from "@/hooks/useTwilioDevice";

interface CallControlsProps {
  callStatus: CallStatus;
  isMuted: boolean;
  isReady: boolean;
  canCall: boolean;
  onCall: () => void;
  onHangUp: () => void;
  onToggleMute: () => void;
  onBackspace: () => void;
  hasDigits: boolean;
}

export function CallControls({
  callStatus,
  isMuted,
  canCall,
  onCall,
  onHangUp,
  onToggleMute,
  onBackspace,
  hasDigits,
}: CallControlsProps) {
  const isInCall =
    callStatus === "connecting" ||
    callStatus === "ringing" ||
    callStatus === "connected";

  return (
    <div className="flex items-center justify-center gap-4 px-4 pt-1">
      {/* Mute / Unmute */}
      {isInCall && (
        <Button
          variant="outline"
          size="icon-lg"
          onClick={onToggleMute}
          className={`h-12 w-12 rounded-full border-slate-200 transition-all duration-200 hover:scale-110 active:scale-95 ${
            isMuted
              ? "bg-yellow-50 text-yellow-600 hover:bg-yellow-100"
              : "bg-slate-50 text-slate-600 hover:bg-slate-100"
          }`}
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <MicOff className="h-5 w-5" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </Button>
      )}

      {/* Call / Hang-up Button */}
      {isInCall ? (
        <Button
          onClick={onHangUp}
          className="h-14 w-14 rounded-full bg-red-500 text-white shadow-lg shadow-red-200 transition-all duration-200 hover:scale-110 hover:bg-red-600 hover:shadow-xl hover:shadow-red-300 active:scale-95"
          title="Hang up"
        >
          <PhoneOff className="h-6 w-6" />
        </Button>
      ) : (
        <Button
          onClick={onCall}
          disabled={!canCall}
          className="h-14 w-14 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-200 transition-all duration-200 hover:scale-110 hover:bg-emerald-600 hover:shadow-xl hover:shadow-emerald-300 active:scale-95 disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100"
          title="Call"
        >
          <Phone className="h-6 w-6" />
        </Button>
      )}

      {/* Backspace */}
      {!isInCall && hasDigits && (
        <Button
          variant="ghost"
          size="icon-lg"
          onClick={onBackspace}
          className="h-12 w-12 rounded-full text-slate-400 transition-all duration-200 hover:scale-110 hover:bg-slate-100 hover:text-slate-600 active:scale-95"
          title="Delete"
        >
          <Delete className="h-5 w-5" />
        </Button>
      )}
    </div>
  );
}
