"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, Trash2, CheckCircle2, ArrowRight } from "lucide-react";

const tool = tools.find((t) => t.id === "duplicate-line-remover")!;

export default function DuplicateLineRemoverPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(true);
  const [removedCount, setRemovedCount] = useState<number | null>(null);

  const processLines = (text: string, isCaseSensitive: boolean, shouldIgnoreWhitespace: boolean) => {
    if (!text) {
      setOutput("");
      setRemovedCount(null);
      return;
    }

    const lines = text.split(/\r\n|\r|\n/);
    const seen = new Set<string>();
    const uniqueLines: string[] = [];
    let duplicates = 0;

    for (const line of lines) {
      let comparisonLine = line;
      
      if (shouldIgnoreWhitespace) {
        comparisonLine = comparisonLine.trim();
      }
      if (!isCaseSensitive) {
        comparisonLine = comparisonLine.toLowerCase();
      }

      // If ignoring whitespace and line is empty, skip completely or keep? 
      // Usually users want to keep empty lines but not duplicate empty lines.
      
      if (!seen.has(comparisonLine)) {
        seen.add(comparisonLine);
        uniqueLines.push(line); // Preserve original formatting
      } else {
        duplicates++;
      }
    }

    setOutput(uniqueLines.join("\n"));
    setRemovedCount(duplicates);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    processLines(val, caseSensitive, ignoreWhitespace);
  };

  const toggleCaseSensitivity = () => {
    const next = !caseSensitive;
    setCaseSensitive(next);
    processLines(input, next, ignoreWhitespace);
  };

  const toggleWhitespaceHandling = () => {
    const next = !ignoreWhitespace;
    setIgnoreWhitespace(next);
    processLines(input, caseSensitive, next);
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInput("");
    setOutput("");
    setRemovedCount(null);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-250px)] min-h-125">
        {/* Input */}
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm">Input Lines</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleClear}
                className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                title="Clear"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="px-4 py-3 bg-background border-b border-border flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={toggleCaseSensitivity}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-foreground font-medium">Case sensitive</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={ignoreWhitespace}
                onChange={toggleWhitespaceHandling}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-foreground font-medium">Ignore leading/trailing whitespace</span>
            </label>
          </div>

          <textarea
            value={input}
            onChange={handleInputChange}
            className="flex-1 w-full p-4 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed whitespace-pre"
            placeholder="Paste your lines here..."
            spellCheck="false"
          />
        </div>

        {/* Action button in the middle for large screens */}
        <div className="lg:hidden flex justify-center -my-3 z-10 relative pointer-events-none">
          <div className="bg-primary text-primary-foreground p-2 rounded-full shadow-md">
            <ArrowRight className="w-5 h-5 rotate-90" />
          </div>
        </div>

        {/* Output */}
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm relative">
          <div className="hidden lg:flex absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
            <div className="bg-primary text-primary-foreground p-2 rounded-full shadow-md">
              <ArrowRight className="w-5 h-5" />
            </div>
          </div>

          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm flex items-center gap-2">
              Unique Lines
              {removedCount !== null && (
                <span className="inline-flex items-center justify-center px-2 py-0.5 bg-primary/20 text-primary text-xs font-bold rounded-full">
                  -{removedCount} duplicates
                </span>
              )}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                disabled={!output}
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-background rounded transition-colors disabled:opacity-50"
                title="Copy"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
          
          <div className="flex-1 relative overflow-auto p-4 bg-card">
            <pre className="font-mono text-sm leading-relaxed whitespace-pre overflow-x-auto">
              {output}
            </pre>
            
            {!output && (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm italic">
                Output will appear here
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
