"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, Trash2, CheckCircle2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const tool = tools.find((t) => t.id === "uuid-generator")!;

export default function UUIDGeneratorPage() {
  const [uuids, setUuids] = useState<string[]>([]);
  const [count, setCount] = useState<number>(1);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const generateUUID = () => {
    const newUuids = Array.from({ length: Math.min(Math.max(count, 1), 100) }, () =>
      crypto.randomUUID()
    );
    setUuids(newUuids);
    setCopiedIndex(null);
    setCopiedAll(false);
  };

  const handleCopy = async (text: string, index: number | "all") => {
    await navigator.clipboard.writeText(text);
    if (index === "all") {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } else {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const handleClear = () => {
    setUuids([]);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="w-full sm:w-48">
              <label className="block text-sm font-medium mb-1.5 text-foreground">
                Number of UUIDs
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={count}
                onChange={(e) => setCount(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-sm"
              />
            </div>
            <button
              onClick={generateUUID}
              className="w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 font-medium rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Generate v4 UUIDs
            </button>
          </div>
        </div>

        {uuids.length > 0 && (
          <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
              <h3 className="font-medium text-sm">Results ({uuids.length})</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(uuids.join("\n"), "all")}
                  className="px-3 py-1.5 text-sm bg-background border border-border hover:bg-muted text-foreground rounded transition-colors flex items-center gap-2"
                >
                  {copiedAll ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copiedAll ? "Copied All" : "Copy All"}
                </button>
                <button
                  onClick={handleClear}
                  className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                  title="Clear"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="divide-y divide-border max-h-125 overflow-y-auto">
              {uuids.map((uuid, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors group">
                  <code className="font-mono text-sm">{uuid}</code>
                  <button
                    onClick={() => handleCopy(uuid, i)}
                    className={cn(
                      "p-1.5 rounded transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100",
                      copiedIndex === i
                        ? "text-green-500 bg-green-500/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-background"
                    )}
                    aria-label="Copy UUID"
                  >
                    {copiedIndex === i ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
