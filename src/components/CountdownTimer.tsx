"use client";

import { useEffect, useState } from "react";
import { Clock, Pause, AlertCircle } from "lucide-react";

interface TimerData {
  title: string;
  isPaused: boolean;
  eventStarted: boolean;
  remainingSeconds: number;
  isEnded: boolean;
  isFrozen: boolean;
}

function formatDuration(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export default function CountdownTimer() {
  const [timerData, setTimerData] = useState<TimerData>({
    title: "CTF",
    isPaused: false,
    eventStarted: false,
    remainingSeconds: 24 * 3600,
    isEnded: false,
    isFrozen: false,
  });

  const syncTimer = () => {
    fetch("/api/event/timer")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setTimerData({
            title: data.title,
            isPaused: data.isPaused,
            eventStarted: data.eventStarted,
            remainingSeconds: data.remainingSeconds,
            isEnded: data.isEnded,
            isFrozen: data.isFrozen,
          });
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    syncTimer();
    // Sync with server every 10 seconds to stay aligned across all devices
    const serverSyncInterval = setInterval(syncTimer, 10000);

    // Local tick every second if running
    const localTickInterval = setInterval(() => {
      setTimerData((prev) => {
        if (prev.isPaused || prev.isEnded || prev.remainingSeconds <= 0) {
          return prev;
        }
        const nextSeconds = prev.remainingSeconds - 1;
        return {
          ...prev,
          remainingSeconds: nextSeconds,
          isEnded: nextSeconds <= 0,
        };
      });
    }, 1000);

    return () => {
      clearInterval(serverSyncInterval);
      clearInterval(localTickInterval);
    };
  }, []);

  const formattedTime = formatDuration(timerData.remainingSeconds);

  if (timerData.isEnded) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-950/40 border border-rose-500/50 text-rose-300 font-mono text-xs font-bold tracking-wider shadow-[0_0_15px_rgba(244,63,94,0.2)]">
        <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
        <span className="uppercase">EVENT ENDED</span>
        <span>{formattedTime}</span>
      </div>
    );
  }

  if (!timerData.eventStarted) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 font-mono text-xs font-bold tracking-wider">
        <Clock className="w-3.5 h-3.5" />
        <span>EVENT NOT STARTED</span>
        <span>{formattedTime}</span>
      </div>
    );
  }

  if (timerData.isPaused) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/40 border border-amber-500/50 text-amber-300 font-mono text-xs font-bold tracking-wider shadow-[0_0_15px_rgba(245,158,11,0.2)]">
        <Pause className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span className="uppercase text-[10px] px-1 rounded bg-amber-500/20 text-amber-300">
          PAUSED
        </span>
        <span>{formattedTime}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/40 border border-amber-300/30 text-amber-100 font-mono text-sm font-semibold tracking-wider shadow-[0_0_15px_rgba(251,191,36,0.12)]">
      <Clock className="w-4 h-4 animate-pulse text-amber-200" />
      <span>{formattedTime}</span>
      {timerData.isFrozen && (
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-200/[0.08] text-amber-100 border border-amber-200/20">
          ❄️ FROZEN
        </span>
      )}
    </div>
  );
}
