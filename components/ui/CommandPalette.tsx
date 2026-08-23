"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { tools } from "@/lib/registry";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const filteredTools = query === ""
    ? tools
    : tools.filter((tool) =>
        tool.name.toLowerCase().includes(query.toLowerCase()) ||
        tool.description.toLowerCase().includes(query.toLowerCase()) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(query.toLowerCase())) ||
        tool.category.toLowerCase().includes(query.toLowerCase())
      );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredTools.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredTools.length) % filteredTools.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredTools.length > 0) {
        setOpen(false);
        router.push(filteredTools[selectedIndex].route);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  if (!open) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 transition-opacity" 
        onClick={() => setOpen(false)}
      />
      <div className="fixed left-1/2 top-1/4 -translate-x-1/2 -translate-y-1/4 w-[90vw] max-w-lg bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[60vh]">
        <div className="flex items-center px-4 py-3 border-b border-border">
          <Search className="w-5 h-5 text-muted-foreground mr-3" />
          <input
            ref={inputRef}
            className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground text-base"
            placeholder="Search tools, formats, or utilities..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded border bg-muted px-2 py-0.5 font-mono text-xs font-medium text-muted-foreground">
            ESC
          </kbd>
        </div>
        
        {filteredTools.length === 0 && (
          <div className="p-6 text-center text-muted-foreground text-sm">
            No results found.
          </div>
        )}
        
        {filteredTools.length > 0 && (
          <div className="flex-1 overflow-y-auto p-2">
            {filteredTools.map((tool, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={tool.id}
                  className={`flex items-center px-3 py-3 rounded-lg cursor-pointer transition-colors ${
                    isSelected ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                  }`}
                  onClick={() => {
                    setOpen(false);
                    router.push(tool.route);
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <tool.icon className={`w-5 h-5 mr-3 ${isSelected ? "text-primary-foreground" : "text-muted-foreground"}`} />
                  <div>
                    <div className="text-sm font-medium">{tool.name}</div>
                    <div className={`text-xs ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"} line-clamp-1`}>
                      {tool.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
