"use client";

import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Clock, ArrowRightLeft } from "lucide-react";

const tool = tools.find((t) => t.id === "timestamp-converter")!;

export default function TimestampConverterPage() {
  const [timestamp, setTimestamp] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");
  const [unit, setUnit] = useState<"s" | "ms">("s");
  
  // Format options
  const [localDate, setLocalDate] = useState("");
  const [utcDate, setUtcDate] = useState("");
  const [isoDate, setIsoDate] = useState("");
  const [relativeTime, setRelativeTime] = useState("");

  const updateFromTimestamp = (ts: string, un: "s" | "ms") => {
    setTimestamp(ts);
    
    if (!ts.trim()) {
      clearOutputs();
      return;
    }
    
    const num = parseInt(ts, 10);
    if (isNaN(num)) {
      clearOutputs();
      return;
    }
    
    const ms = un === "s" ? num * 1000 : num;
    const date = new Date(ms);
    
    if (isNaN(date.getTime())) {
      clearOutputs();
      return;
    }
    
    // Set date input format (YYYY-MM-DDTHH:mm) for local time
    // We have to pad values correctly
    const pad = (n: number) => n.toString().padStart(2, "0");
    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const min = pad(date.getMinutes());
    const sec = pad(date.getSeconds());
    
    setDateStr(`${yyyy}-${mm}-${dd}T${hh}:${min}:${sec}`);
    
    setOutputs(date);
  };

  const updateFromDate = (dStr: string) => {
    setDateStr(dStr);
    
    if (!dStr.trim()) {
      clearOutputs();
      return;
    }
    
    const date = new Date(dStr);
    if (isNaN(date.getTime())) {
      clearOutputs();
      return;
    }
    
    const ms = date.getTime();
    const ts = unit === "s" ? Math.floor(ms / 1000) : ms;
    
    setTimestamp(ts.toString());
    setOutputs(date);
  };

  const setOutputs = (date: Date) => {
    setLocalDate(date.toLocaleString());
    setUtcDate(date.toUTCString());
    setIsoDate(date.toISOString());
    
    // Calculate relative time
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffSec = Math.round(diffMs / 1000);
    
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    
    if (Math.abs(diffSec) < 60) {
      setRelativeTime(rtf.format(diffSec, "second"));
    } else if (Math.abs(diffSec) < 3600) {
      setRelativeTime(rtf.format(Math.round(diffSec / 60), "minute"));
    } else if (Math.abs(diffSec) < 86400) {
      setRelativeTime(rtf.format(Math.round(diffSec / 3600), "hour"));
    } else if (Math.abs(diffSec) < 2592000) {
      setRelativeTime(rtf.format(Math.round(diffSec / 86400), "day"));
    } else if (Math.abs(diffSec) < 31536000) {
      setRelativeTime(rtf.format(Math.round(diffSec / 2592000), "month"));
    } else {
      setRelativeTime(rtf.format(Math.round(diffSec / 31536000), "year"));
    }
  };

  const clearOutputs = () => {
    setLocalDate("");
    setUtcDate("");
    setIsoDate("");
    setRelativeTime("");
  };

  // Initialize with current time
  useEffect(() => {
    const now = new Date();
    updateFromTimestamp(Math.floor(now.getTime() / 1000).toString(), "s");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUnitToggle = () => {
    const newUnit = unit === "s" ? "ms" : "s";
    setUnit(newUnit);
    
    const num = parseInt(timestamp, 10);
    if (!isNaN(num)) {
      const newTs = newUnit === "ms" ? num * 1000 : Math.floor(num / 1000);
      updateFromTimestamp(newTs.toString(), newUnit);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        {/* Converter Section */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-row gap-6 items-center">
            
            {/* Timestamp Input */}
            <div className="flex-1 w-full space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center justify-between">
                <span>Unix Timestamp</span>
                <button 
                  onClick={handleUnitToggle}
                  className="text-xs bg-muted hover:bg-muted/80 px-2 py-1 rounded transition-colors text-muted-foreground"
                >
                  Unit: {unit === "s" ? "Seconds" : "Milliseconds"}
                </button>
              </label>
              <input
                type="number"
                value={timestamp}
                onChange={(e) => updateFromTimestamp(e.target.value, unit)}
                className="w-full text-center sm:text-left text-2xl font-mono font-bold bg-muted/50 border border-border rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all p-4 text-foreground"
                placeholder="1690000000"
              />
            </div>

            <ArrowRightLeft className="w-6 h-6 text-muted-foreground shrink-0 hidden md:block" />
            <ArrowRightLeft className="w-6 h-6 text-muted-foreground shrink-0 md:hidden rotate-90" />

            {/* Date Input */}
            <div className="flex-1 w-full space-y-2">
              <label className="text-sm font-medium text-foreground block">
                Local Date & Time
              </label>
              <input
                type="datetime-local"
                step="1"
                value={dateStr}
                onChange={(e) => updateFromDate(e.target.value)}
                className="w-full text-center sm:text-left text-xl font-mono font-bold bg-muted/50 border border-border rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all p-4 text-foreground h-16.5"
              />
            </div>

          </div>
        </div>

        {/* Results Section */}
        {localDate && (
          <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 bg-muted/50 border-b border-border flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">Time Formats</h3>
            </div>
            
            <div className="divide-y divide-border">
              <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-muted/30 transition-colors">
                <span className="text-sm font-medium text-muted-foreground w-32">Local Time</span>
                <span className="font-mono text-foreground font-medium text-sm sm:text-base break-all">{localDate}</span>
              </div>
              
              <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-muted/30 transition-colors">
                <span className="text-sm font-medium text-muted-foreground w-32">UTC Time</span>
                <span className="font-mono text-foreground font-medium text-sm sm:text-base break-all">{utcDate}</span>
              </div>
              
              <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-muted/30 transition-colors">
                <span className="text-sm font-medium text-muted-foreground w-32">ISO 8601</span>
                <span className="font-mono text-foreground font-medium text-sm sm:text-base break-all">{isoDate}</span>
              </div>

              <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-muted/30 transition-colors">
                <span className="text-sm font-medium text-muted-foreground w-32">Relative</span>
                <span className="font-medium text-primary text-sm sm:text-base capitalize">{relativeTime}</span>
              </div>
            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
