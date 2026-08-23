"use client";

import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";

const tool = tools.find((t) => t.id === "date-difference")!;

export default function DateDifferencePage() {
  const [date1, setDate1] = useState("");
  const [date2, setDate2] = useState("");

  const [diffStr, setDiffStr] = useState<string | null>(null);
  const [totalDays, setTotalDays] = useState<number | null>(null);

  // Initialize with today and today + 30 days
  useEffect(() => {
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    setDate1(today.toISOString().split("T")[0]);
    setDate2(nextMonth.toISOString().split("T")[0]);
  }, []);

  useEffect(() => {
    if (!date1 || !date2) {
      setDiffStr(null);
      setTotalDays(null);
      return;
    }

    const d1 = new Date(date1);
    const d2 = new Date(date2);

    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) {
      setDiffStr(null);
      setTotalDays(null);
      return;
    }

    // Ensure d1 is the earlier date
    const start = d1 < d2 ? d1 : d2;
    const end = d1 < d2 ? d2 : d1;

    // Total days calculation
    const msPerDay = 1000 * 60 * 60 * 24;
    // use UTC to avoid daylight saving issues
    const utc1 = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const utc2 = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
    const days = Math.floor((utc2 - utc1) / msPerDay);
    setTotalDays(days);

    // Exact difference calculation (Years, Months, Days)
    let yDiff = end.getFullYear() - start.getFullYear();
    let mDiff = end.getMonth() - start.getMonth();
    let dDiff = end.getDate() - start.getDate();

    if (dDiff < 0) {
      mDiff -= 1;
      // Get the number of days in the previous month
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
      dDiff += prevMonth;
    }

    if (mDiff < 0) {
      yDiff -= 1;
      mDiff += 12;
    }

    const parts = [];
    if (yDiff > 0) parts.push(`${yDiff} year${yDiff > 1 ? "s" : ""}`);
    if (mDiff > 0) parts.push(`${mDiff} month${mDiff > 1 ? "s" : ""}`);
    if (dDiff > 0 || (yDiff === 0 && mDiff === 0)) parts.push(`${dDiff} day${dDiff !== 1 ? "s" : ""}`);

    setDiffStr(parts.join("\n"));
  }, [date1, date2]);

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-1 space-y-2">
              <label className="block text-sm font-medium text-foreground">
                Start Date
              </label>
              <input
                type="date"
                value={date1}
                onChange={(e) => setDate1(e.target.value)}
                className="w-full px-4 py-3 bg-muted border-none rounded-lg text-foreground focus:ring-2 focus:ring-primary outline-none font-medium text-lg"
              />
            </div>
            
            <div className="flex-1 space-y-2">
              <label className="block text-sm font-medium text-foreground">
                End Date
              </label>
              <input
                type="date"
                value={date2}
                onChange={(e) => setDate2(e.target.value)}
                className="w-full px-4 py-3 bg-muted border-none rounded-lg text-foreground focus:ring-2 focus:ring-primary outline-none font-medium text-lg"
              />
            </div>
          </div>
        </div>

        {totalDays !== null && (
          <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-border">
            
            <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                Exact Difference
              </h3>
              <div className="whitespace-pre-line text-2xl font-bold leading-tight">
                {diffStr}
              </div>
            </div>

            <div className="flex-1 p-8 bg-primary/5 flex flex-col items-center justify-center text-center">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                Total Days
              </h3>
              <div className="text-4xl font-bold text-primary">
                {totalDays.toLocaleString()} <span className="text-xl">days</span>
              </div>
            </div>

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
