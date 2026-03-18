"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Phone, Trash2, Clock, ArrowUpRight } from "lucide-react";
import { formatForDisplay } from "@/lib/validators";

export interface CallRecord {
  id: string;
  number: string;
  status: "completed" | "missed" | "failed";
  duration: number;
  timestamp: number;
}

interface CallHistoryProps {
  onRedial: (number: string) => void;
}

const STORAGE_KEY = "twilio-dialer-history";

function loadHistory(): CallRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveHistory(records: CallRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function addCallRecord(record: Omit<CallRecord, "id">) {
  const records = loadHistory();
  const newRecord: CallRecord = {
    ...record,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  };
  records.unshift(newRecord);
  // Only keep the last 50
  if (records.length > 50) records.splice(50);
  saveHistory(records);
  // Dispatch event so other components know
  window.dispatchEvent(new Event("call-history-updated"));
}

function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(seconds: number): string {
  if (seconds === 0) return "0s";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export function CallHistory({ onRedial }: CallHistoryProps) {
  const [history, setHistory] = useState<CallRecord[]>([]);

  useEffect(() => {
    setHistory(loadHistory());

    const handler = () => setHistory(loadHistory());
    window.addEventListener("call-history-updated", handler);
    return () => window.removeEventListener("call-history-updated", handler);
  }, []);

  const clearHistory = () => {
    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  };

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-slate-300">
        <Clock className="h-6 w-6" />
        <p className="text-xs">No recent calls</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-4 pb-2 pt-2">
        <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Recent Calls
        </h3>
        <Button
          variant="ghost"
          size="xs"
          onClick={clearHistory}
          className="text-slate-400 hover:text-red-500"
        >
          <Trash2 className="mr-1 h-3 w-3" />
          Clear
        </Button>
      </div>
      <Separator className="bg-slate-100" />
      <div className="max-h-44 overflow-y-auto scrollbar-thin">
        {history.map((record) => (
          <button
            key={record.id}
            onClick={() => onRedial(record.number)}
            className="group flex w-full items-center gap-2.5 px-4 py-2 text-left transition-colors hover:bg-slate-50"
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full ${
                record.status === "completed"
                  ? "bg-emerald-50 text-emerald-500"
                  : record.status === "missed"
                  ? "bg-amber-50 text-amber-500"
                  : "bg-red-50 text-red-500"
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium text-slate-800">
                {formatForDisplay(record.number)}
              </span>
              <span className="text-[10px] text-slate-400">
                {formatTimestamp(record.timestamp)} · {formatDuration(record.duration)}
              </span>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-300 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        ))}
      </div>
    </div>
  );
}
