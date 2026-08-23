"use client";

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Trash2 } from "lucide-react";

const tool = tools.find((t) => t.id === "word-counter")!;

export default function WordCounterPage() {
  const [input, setInput] = useState("");

  const stats = useMemo(() => {
    const text = input || "";
    
    // Words: split by whitespace (excluding empty strings)
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    
    // Characters: raw length
    const characters = text.length;
    
    // Characters without spaces
    const charactersNoSpaces = text.replace(/\s/g, "").length;
    
    // Lines: split by newline
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
    
    // Paragraphs: split by multiple newlines
    const paragraphs = text.trim() ? text.trim().split(/\n\s*\n/).length : 0;

    return [
      { label: "Words", value: words },
      { label: "Characters", value: characters },
      { label: "Characters (no spaces)", value: charactersNoSpaces },
      { label: "Lines", value: lines },
      { label: "Paragraphs", value: paragraphs },
    ];
  }, [input]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-250px)] min-h-125">
        {/* Input */}
        <div className="lg:col-span-3 flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm">Input Text</h3>
            <button
              onClick={() => setInput("")}
              className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
              title="Clear"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 w-full p-4 bg-transparent border-none outline-none resize-none text-base leading-relaxed"
            placeholder="Type or paste your text here..."
            spellCheck="false"
          />
        </div>

        {/* Stats */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-bold text-foreground mb-1">
                {stat.value.toLocaleString()}
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
