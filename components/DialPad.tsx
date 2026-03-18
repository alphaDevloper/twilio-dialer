"use client";

import { Button } from "@/components/ui/button";

interface DialPadProps {
  onDigitPress: (digit: string) => void;
  disabled?: boolean;
}

const keys = [
  { digit: "1", letters: "" },
  { digit: "2", letters: "ABC" },
  { digit: "3", letters: "DEF" },
  { digit: "4", letters: "GHI" },
  { digit: "5", letters: "JKL" },
  { digit: "6", letters: "MNO" },
  { digit: "7", letters: "PQRS" },
  { digit: "8", letters: "TUV" },
  { digit: "9", letters: "WXYZ" },
  { digit: "*", letters: "" },
  { digit: "0", letters: "+" },
  { digit: "#", letters: "" },
];

export function DialPad({ onDigitPress, disabled }: DialPadProps) {
  return (
    <div className="grid grid-cols-3 gap-1.5 px-5">
      {keys.map(({ digit, letters }) => (
        <Button
          key={digit}
          variant="outline"
          disabled={disabled}
          onClick={() => onDigitPress(digit)}
          className="group relative h-[50px] w-full rounded-2xl border-slate-200 bg-slate-50 text-lg font-semibold text-slate-800 transition-all duration-200 hover:scale-105 hover:bg-slate-100 hover:shadow-md hover:shadow-slate-200/50 active:scale-95 disabled:opacity-30"
        >
          <div className="flex flex-col items-center gap-0">
            <span className="text-xl leading-tight">{digit}</span>
            {letters && (
              <span className="text-[10px] font-normal tracking-[0.2em] text-slate-400">
                {letters}
              </span>
            )}
          </div>
        </Button>
      ))}
    </div>
  );
}
