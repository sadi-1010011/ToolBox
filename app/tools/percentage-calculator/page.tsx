"use client";

import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";

const tool = tools.find((t) => t.id === "percentage-calculator")!;

export default function PercentageCalculatorPage() {
  // Mode 1: What is X% of Y?
  const [val1_X, setVal1_X] = useState("20");
  const [val1_Y, setVal1_Y] = useState("500");
  const [res1, setRes1] = useState("");

  // Mode 2: X is what percent of Y?
  const [val2_X, setVal2_X] = useState("100");
  const [val2_Y, setVal2_Y] = useState("500");
  const [res2, setRes2] = useState("");

  // Mode 3: Percentage increase/decrease from X to Y
  const [val3_X, setVal3_X] = useState("400");
  const [val3_Y, setVal3_Y] = useState("500");
  const [res3, setRes3] = useState("");

  useEffect(() => {
    const x = parseFloat(val1_X);
    const y = parseFloat(val1_Y);
    if (!isNaN(x) && !isNaN(y)) {
      setRes1(((x / 100) * y).toString());
    } else {
      setRes1("");
    }
  }, [val1_X, val1_Y]);

  useEffect(() => {
    const x = parseFloat(val2_X);
    const y = parseFloat(val2_Y);
    if (!isNaN(x) && !isNaN(y) && y !== 0) {
      setRes2(((x / y) * 100).toFixed(2).replace(/\.00$/, ""));
    } else {
      setRes2("");
    }
  }, [val2_X, val2_Y]);

  useEffect(() => {
    const x = parseFloat(val3_X);
    const y = parseFloat(val3_Y);
    if (!isNaN(x) && !isNaN(y) && x !== 0) {
      const diff = y - x;
      const pct = (diff / x) * 100;
      setRes3((pct > 0 ? "+" : "") + pct.toFixed(2).replace(/\.00$/, "") + "%");
    } else {
      setRes3("");
    }
  }, [val3_X, val3_Y]);

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        {/* Mode 1 */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-4 text-lg">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <span className="font-medium">What is</span>
            <input
              type="number"
              value={val1_X}
              onChange={(e) => setVal1_X(e.target.value)}
              className="w-24 px-3 py-2 bg-muted border-none rounded-lg text-center font-bold focus:ring-2 focus:ring-primary outline-none"
              placeholder="0"
            />
            <span className="font-medium">% of</span>
            <input
              type="number"
              value={val1_Y}
              onChange={(e) => setVal1_Y(e.target.value)}
              className="w-24 px-3 py-2 bg-muted border-none rounded-lg text-center font-bold focus:ring-2 focus:ring-primary outline-none"
              placeholder="0"
            />
            <span className="font-medium hidden sm:inline">?</span>
          </div>
          
          <div className="hidden sm:block text-muted-foreground">→</div>
          
          <div className="flex-1 w-full sm:w-auto bg-primary/10 text-primary border border-primary/20 rounded-xl p-4 flex items-center justify-center sm:justify-start min-h-[4rem]">
            <span className="text-3xl font-bold break-all">
              {res1 || "-"}
            </span>
          </div>
        </div>

        {/* Mode 2 */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-4 text-lg">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <input
              type="number"
              value={val2_X}
              onChange={(e) => setVal2_X(e.target.value)}
              className="w-24 px-3 py-2 bg-muted border-none rounded-lg text-center font-bold focus:ring-2 focus:ring-primary outline-none"
              placeholder="0"
            />
            <span className="font-medium">is what % of</span>
            <input
              type="number"
              value={val2_Y}
              onChange={(e) => setVal2_Y(e.target.value)}
              className="w-24 px-3 py-2 bg-muted border-none rounded-lg text-center font-bold focus:ring-2 focus:ring-primary outline-none"
              placeholder="0"
            />
            <span className="font-medium hidden sm:inline">?</span>
          </div>
          
          <div className="hidden sm:block text-muted-foreground">→</div>
          
          <div className="flex-1 w-full sm:w-auto bg-primary/10 text-primary border border-primary/20 rounded-xl p-4 flex items-center justify-center sm:justify-start min-h-[4rem]">
            <span className="text-3xl font-bold break-all">
              {res2 ? `${res2}%` : "-"}
            </span>
          </div>
        </div>

        {/* Mode 3 */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-4 text-lg">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <span className="font-medium">Change from</span>
            <input
              type="number"
              value={val3_X}
              onChange={(e) => setVal3_X(e.target.value)}
              className="w-24 px-3 py-2 bg-muted border-none rounded-lg text-center font-bold focus:ring-2 focus:ring-primary outline-none"
              placeholder="0"
            />
            <span className="font-medium">to</span>
            <input
              type="number"
              value={val3_Y}
              onChange={(e) => setVal3_Y(e.target.value)}
              className="w-24 px-3 py-2 bg-muted border-none rounded-lg text-center font-bold focus:ring-2 focus:ring-primary outline-none"
              placeholder="0"
            />
            <span className="font-medium hidden sm:inline">is</span>
          </div>
          
          <div className="hidden sm:block text-muted-foreground">→</div>
          
          <div className="flex-1 w-full sm:w-auto bg-primary/10 text-primary border border-primary/20 rounded-xl p-4 flex items-center justify-center sm:justify-start min-h-[4rem]">
            <span className="text-3xl font-bold break-all">
              {res3 || "-"}
            </span>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
