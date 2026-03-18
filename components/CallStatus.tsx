"use client";

import { Badge } from "@/components/ui/badge";
import { PhoneCall, PhoneForwarded, Phone, PhoneOff, AlertCircle } from "lucide-react";
import type { CallStatus } from "@/hooks/useTwilioDevice";

interface CallStatusDisplayProps {
  callStatus: CallStatus;
  callDuration: number;
  error: string | null;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

const statusConfig: Record<
  CallStatus,
  {
    label: string;
    icon: React.ElementType;
    className: string;
    pulse?: boolean;
  }
> = {
  idle: {
    label: "Ready",
    icon: Phone,
    className: "bg-slate-100 text-slate-500 border-slate-200",
  },
  connecting: {
    label: "Connecting",
    icon: PhoneForwarded,
    className: "bg-blue-50 text-blue-600 border-blue-200",
    pulse: true,
  },
  ringing: {
    label: "Ringing",
    icon: PhoneCall,
    className: "bg-amber-50 text-amber-600 border-amber-200",
    pulse: true,
  },
  connected: {
    label: "Connected",
    icon: PhoneCall,
    className: "bg-emerald-50 text-emerald-600 border-emerald-200",
  },
  disconnected: {
    label: "Call Ended",
    icon: PhoneOff,
    className: "bg-slate-100 text-slate-400 border-slate-200",
  },
  error: {
    label: "Error",
    icon: AlertCircle,
    className: "bg-red-50 text-red-500 border-red-200",
  },
};

export function CallStatusDisplay({
  callStatus,
  callDuration,
  error,
}: CallStatusDisplayProps) {
  const config = statusConfig[callStatus];
  const Icon = config.icon;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <Badge
          variant="outline"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
        >
          {config.pulse && (
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
            </span>
          )}
          <Icon className="h-3 w-3" />
          {config.label}
        </Badge>
      </div>

      {/* Duration timer */}
      {callStatus === "connected" && (
        <span className="font-mono text-2xl font-light tracking-wider text-slate-800">
          {formatDuration(callDuration)}
        </span>
      )}

      {/* Error message */}
      {error && callStatus === "error" && (
        <p className="max-w-xs text-center text-xs text-red-500/80">
          {error}
        </p>
      )}
    </div>
  );
}
