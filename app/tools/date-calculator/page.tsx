"use client";

import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { CalendarDays } from "lucide-react";

const tool = tools.find((t) => t.id === "date-calculator")!;

type Operation = "add" | "subtract";

export default function DateCalculatorPage() {
  const [baseDate, setBaseDate] = useState("");
  
  const [operation, setOperation] = useState<Operation>("add");
  const [years, setYears] = useState("0");
  const [months, setMonths] = useState("0");
  const [weeks, setWeeks] = useState("0");
  const [days, setDays] = useState("0");
  
  const [resultDate, setResultDate] = useState<Date | null>(null);

  useEffect(() => {
    // Initialize with today's date
    const today = new Date();
    setBaseDate(today.toISOString().split("T")[0]);
  }, []);

  useEffect(() => {
    calculateDate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseDate, operation, years, months, weeks, days]);

  const calculateDate = () => {
    if (!baseDate) {
      setResultDate(null);
      return;
    }

    const date = new Date(baseDate);
    if (isNaN(date.getTime())) {
      setResultDate(null);
      return;
    }

    const y = parseInt(years, 10) || 0;
    const m = parseInt(months, 10) || 0;
    const w = parseInt(weeks, 10) || 0;
    const d = parseInt(days, 10) || 0;

    const multiplier = operation === "add" ? 1 : -1;

    // Apply years and months first (which affect calendar logic)
    date.setFullYear(date.getFullYear() + (y * multiplier));
    date.setMonth(date.getMonth() + (m * multiplier));
    
    // Apply weeks and days
    date.setDate(date.getDate() + ((w * 7) * multiplier) + (d * multiplier));

    setResultDate(date);
  };

  const handleReset = () => {
    setOperation("add");
    setYears("0");
    setMonths("0");
    setWeeks("0");
    setDays("0");
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-border">
          
          {/* Controls */}
          <div className="p-6 md:w-1/2 space-y-6 bg-muted/20">
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground block">
                Start Date
              </label>
              <input
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-foreground font-medium"
              />
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <div className="flex bg-muted p-1 rounded-lg">
                <button
                  onClick={() => setOperation("add")}
                  className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    operation === "add" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Add
                </button>
                <button
                  onClick={() => setOperation("subtract")}
                  className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    operation === "subtract" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Subtract
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Years</label>
                  <input
                    type="number"
                    min="0"
                    value={years}
                    onChange={(e) => setYears(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded text-foreground font-mono focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Months</label>
                  <input
                    type="number"
                    min="0"
                    value={months}
                    onChange={(e) => setMonths(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded text-foreground font-mono focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Weeks</label>
                  <input
                    type="number"
                    min="0"
                    value={weeks}
                    onChange={(e) => setWeeks(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded text-foreground font-mono focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Days</label>
                  <input
                    type="number"
                    min="0"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded text-foreground font-mono focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleReset}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Reset values
                </button>
              </div>
            </div>

          </div>

          {/* Result Output */}
          <div className="p-8 md:w-1/2 flex flex-col items-center justify-center text-center bg-card">
            
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
              <CalendarDays className="w-8 h-8" />
            </div>
            
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Result Date
            </h3>
            
            <div className="text-4xl font-bold text-foreground mb-4 leading-tight">
              {resultDate ? (
                <>
                  {resultDate.toLocaleDateString(undefined, {
                    weekday: 'long',
                  })}
                  <br />
                  <span className="text-primary">
                    {resultDate.toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </>
              ) : (
                <span className="text-muted-foreground text-2xl">Invalid Date</span>
              )}
            </div>

            <p className="text-sm text-muted-foreground">
              {operation === "add" ? "Added" : "Subtracted"}{" "}
              {[
                parseInt(years) ? `${years} year(s)` : "",
                parseInt(months) ? `${months} month(s)` : "",
                parseInt(weeks) ? `${weeks} week(s)` : "",
                parseInt(days) ? `${days} day(s)` : ""
              ].filter(Boolean).join(", ") || "0 days"}{" "}
              {operation === "add" ? "to" : "from"} the start date.
            </p>

          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
