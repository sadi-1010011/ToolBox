"use client";

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { diffWordsWithSpace, diffLines } from "diff";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const tool = tools.find((t) => t.id === "text-diff")!;

export default function TextDiffPage() {
  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [diffMode, setDiffMode] = useState<"words" | "lines">("words");

  const diffResult = useMemo(() => {
    if (!original && !modified) return [];
    
    if (diffMode === "words") {
      return diffWordsWithSpace(original, modified);
    } else {
      return diffLines(original, modified);
    }
  }, [original, modified, diffMode]);

  const handleClear = () => {
    setOriginal("");
    setModified("");
  };

  return (
    <ToolLayout tool={tool}>
      <div className="flex flex-col gap-6 h-[calc(100vh-250px)] min-h-125">
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex bg-muted p-1 rounded-lg">
            <button
              onClick={() => setDiffMode("words")}
              className={cn(
                "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                diffMode === "words" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Word Diff
            </button>
            <button
              onClick={() => setDiffMode("lines")}
              className={cn(
                "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                diffMode === "lines" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Line Diff
            </button>
          </div>
          
          <button
            onClick={handleClear}
            className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-sm transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear Both
          </button>
        </div>

        {/* Input Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 max-h-[50%]">
          <div className="flex flex-col bg-card border border-border rounded-xl overflow-hidden shadow-sm h-full">
            <div className="px-4 py-3 bg-muted/50 border-b border-border flex items-center justify-between">
              <h3 className="font-medium text-sm">Original Text</h3>
            </div>
            <textarea
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              className="flex-1 p-4 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed whitespace-pre"
              placeholder="Paste original text here..."
              spellCheck="false"
            />
          </div>

          <div className="flex flex-col bg-card border border-border rounded-xl overflow-hidden shadow-sm h-full">
            <div className="px-4 py-3 bg-muted/50 border-b border-border flex items-center justify-between">
              <h3 className="font-medium text-sm">Modified Text</h3>
            </div>
            <textarea
              value={modified}
              onChange={(e) => setModified(e.target.value)}
              className="flex-1 p-4 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed whitespace-pre"
              placeholder="Paste modified text here..."
              spellCheck="false"
            />
          </div>
        </div>

        {/* Diff Result */}
        <div className="flex flex-col flex-1 bg-card border border-border rounded-xl overflow-hidden shadow-sm min-h-50">
          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm">Differences</h3>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-red-500 bg-red-500/10 px-2 py-0.5 rounded">
                Removed
              </span>
              <span className="flex items-center gap-1.5 text-green-500 bg-green-500/10 px-2 py-0.5 rounded">
                Added
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4 bg-card font-mono text-sm leading-relaxed">
            {diffResult.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground italic text-sm">
                Enter text in both panels to see differences
              </div>
            ) : (
              <div className="whitespace-pre-wrap wrap-break-word">
                {diffResult.map((part, index) => {
                  return (
                    <span
                      key={index}
                      className={cn(
                        part.added ? "bg-green-500/20 text-green-700 dark:text-green-400 font-medium px-0.5 rounded" : "",
                        part.removed ? "bg-red-500/20 text-red-700 dark:text-red-400 font-medium line-through decoration-red-500/50 px-0.5 rounded" : "",
                        !part.added && !part.removed ? "text-muted-foreground" : ""
                      )}
                    >
                      {part.value}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        
      </div>
    </ToolLayout>
  );
}
