"use client";

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Trash2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const tool = tools.find((t) => t.id === "regex-tester")!;

export default function RegexTesterPage() {
  const [regex, setRegex] = useState("");
  const [flags, setFlags] = useState("gm");
  const [testString, setTestString] = useState("");

  const { error, matchCount, highlightedText } = useMemo(() => {
    if (!regex) {
      return { error: null, matchCount: 0, highlightedText: testString };
    }

    try {
      const re = new RegExp(regex, flags);
      const matches = Array.from(testString.matchAll(re));
      const highlighted = [];
      let lastIndex = 0;

      for (const match of matches) {
        if (match.index === undefined) continue;
        
        // Add text before match
        if (match.index > lastIndex) {
          highlighted.push(
            <span key={`text-${lastIndex}`}>{testString.slice(lastIndex, match.index)}</span>
          );
        }
        
        // Add matched text
        highlighted.push(
          <mark key={`match-${match.index}`} className="bg-primary/30 text-primary font-medium rounded px-0.5">
            {match[0]}
          </mark>
        );
        
        lastIndex = match.index + match[0].length;
      }
      
      // Add remaining text
      if (lastIndex < testString.length) {
        highlighted.push(
          <span key={`text-${lastIndex}`}>{testString.slice(lastIndex)}</span>
        );
      }

      return { error: null, matchCount: matches.length, highlightedText: highlighted.length > 0 ? highlighted : testString };
    } catch (e) {
      return { error: (e as Error).message || "Invalid regular expression", matchCount: 0, highlightedText: testString };
    }
  }, [regex, flags, testString]);

  const handleClear = () => {
    setRegex("");
    setTestString("");
  };

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 gap-6">
        {/* Regex Input area */}
        <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 flex items-center bg-background border border-border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary focus-within:border-primary transition-all">
              <div className="px-3 py-2 text-muted-foreground font-mono bg-muted border-r border-border select-none">
                /
              </div>
              <input
                type="text"
                value={regex}
                onChange={(e) => setRegex(e.target.value)}
                className="flex-1 px-3 py-2 bg-transparent border-none outline-none font-mono text-sm w-full"
                placeholder="Regular expression..."
                spellCheck="false"
              />
              <div className="px-3 py-2 text-muted-foreground font-mono bg-muted border-l border-border select-none">
                /
              </div>
              <input
                type="text"
                value={flags}
                onChange={(e) => setFlags(e.target.value)}
                className="w-16 px-3 py-2 bg-transparent border-none outline-none font-mono text-sm text-primary"
                placeholder="gm"
                spellCheck="false"
              />
            </div>
            <button
              onClick={handleClear}
              className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
          </div>
          
          <div className="mt-3 flex gap-2 flex-wrap">
            {['g', 'm', 'i', 's', 'u', 'y'].map(flag => (
              <button
                key={flag}
                onClick={() => {
                  if (flags.includes(flag)) {
                    setFlags(flags.replace(flag, ''));
                  } else {
                    setFlags(flags + flag);
                  }
                }}
                className={cn(
                  "px-2.5 py-1 text-xs font-mono rounded transition-colors",
                  flags.includes(flag) 
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "bg-muted text-muted-foreground border border-transparent hover:bg-muted/80"
                )}
                title={`Toggle '${flag}' flag`}
              >
                {flag}
              </button>
            ))}
          </div>
          
          {error && (
            <div className="mt-3 flex items-start gap-2 text-destructive text-sm font-mono">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Test String and Results area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-350px)] min-h-100">
          
          <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
              <h3 className="font-medium text-sm">Test String</h3>
            </div>
            <textarea
              value={testString}
              onChange={(e) => setTestString(e.target.value)}
              className="flex-1 w-full p-4 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed"
              placeholder="Enter text to test your regular expression against..."
              spellCheck="false"
            />
          </div>

          <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
              <h3 className="font-medium text-sm">
                Matches 
                {regex && !error && (
                  <span className="ml-2 inline-flex items-center justify-center px-2 py-0.5 bg-primary text-primary-foreground text-xs font-bold rounded-full">
                    {matchCount}
                  </span>
                )}
              </h3>
            </div>
            
            <div className="flex-1 relative overflow-auto p-4 bg-transparent font-mono text-sm leading-relaxed whitespace-pre-wrap break-all">
              {highlightedText}
              
              {!testString && (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm italic">
                  Results will appear here
                </div>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </ToolLayout>
  );
}
