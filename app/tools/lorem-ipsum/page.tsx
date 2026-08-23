"use client";

import { useState, useEffect, useCallback } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, RefreshCw, Check, AlignLeft } from "lucide-react";
import { loremIpsum } from "lorem-ipsum";
import { cn } from "@/lib/utils";

const tool = tools.find((t) => t.id === "lorem-ipsum")!;

type Unit = "words" | "sentences" | "paragraphs";

export default function LoremIpsumPage() {
  const [output, setOutput] = useState("");
  const [count, setCount] = useState(3);
  const [unit, setUnit] = useState<Unit>("paragraphs");
  
  const [copied, setCopied] = useState(false);

  const generateLorem = useCallback(() => {
    try {
      const text = loremIpsum({
        count,
        units: unit,
        sentenceLowerBound: 5,
        sentenceUpperBound: 15,
        paragraphLowerBound: 3,
        paragraphUpperBound: 7,
        format: "plain",
      });
      setOutput(text);
      setCopied(false);
    } catch (error) {
      console.error("Error generating lorem ipsum:", error);
      setOutput("Error generating text.");
    }
  }, [count, unit]);

  useEffect(() => {
    generateLorem();
  }, [generateLorem]);

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        {/* Controls */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6">
          
          <div className="flex-1 w-full flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full sm:w-1/3">
              <label className="text-sm font-medium text-foreground block mb-1.5">Count</label>
              <input
                type="number"
                min="1"
                max="1000"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none font-mono text-foreground"
              />
            </div>

            <div className="w-full sm:w-2/3">
              <label className="text-sm font-medium text-foreground block mb-1.5">Unit</label>
              <div className="flex bg-muted p-1 rounded-lg">
                {(["words", "sentences", "paragraphs"] as Unit[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => setUnit(u)}
                    className={cn(
                      "flex-1 py-2 text-sm font-medium rounded-md transition-colors capitalize",
                      unit === u ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="w-full sm:w-auto flex gap-2 shrink-0">
            <button
              onClick={handleCopy}
              className={cn(
                "flex-1 sm:flex-none px-4 py-2.5 border rounded-lg flex items-center justify-center gap-2 transition-colors font-medium text-sm",
                copied 
                  ? "bg-green-500/10 text-green-600 border-green-500/20 dark:text-green-400" 
                  : "bg-card hover:bg-muted text-foreground border-border"
              )}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              onClick={generateLorem}
              className="px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground border-transparent rounded-lg flex items-center justify-center transition-colors shadow-sm"
              title="Regenerate"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Output Panel */}
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col">
          <div className="px-4 py-3 bg-muted/50 border-b border-border flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-primary" />
            <h3 className="font-medium text-sm text-foreground">Generated Text</h3>
          </div>
          <div className="p-6 md:p-8 bg-card text-foreground min-h-75">
            {unit === "paragraphs" ? (
              <div className="space-y-4">
                {output.split("\n").map((p, i) => (
                  <p key={i} className="leading-relaxed">{p}</p>
                ))}
              </div>
            ) : (
              <p className="leading-relaxed">{output}</p>
            )}
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
