"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { Search } from "lucide-react";
import { tools, Category } from "@/lib/registry";
import { useAppStore } from "@/lib/store";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { favorites, recent } = useAppStore();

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

  // When query is empty, show favorites first, then recents, then all grouped by category
  // When query has text, show flat filtered results grouped by category
  const { sections, flatItems } = useMemo(() => {
    if (query === "") {
      const secs: { label: string; items: typeof tools }[] = [];
      const favTools = favorites
        .map((id) => tools.find((t) => t.id === id))
        .filter(Boolean) as typeof tools;
      const recentTools = recent
        .slice(0, 4)
        .map((r) => tools.find((t) => t.id === r.id))
        .filter(Boolean) as typeof tools;

      if (favTools.length > 0) {
        secs.push({ label: "Favorites", items: favTools });
      }
      if (recentTools.length > 0) {
        secs.push({ label: "Recent", items: recentTools });
      }

      // Group remaining by category
      const categories = [...new Set(tools.map((t) => t.category))] as Category[];
      for (const cat of categories) {
        secs.push({
          label: cat,
          items: tools.filter((t) => t.category === cat),
        });
      }

      const flat = secs.flatMap((s) => s.items);
      return { sections: secs, flatItems: flat };
    }

    const filtered = tools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(query.toLowerCase()) ||
        tool.description.toLowerCase().includes(query.toLowerCase()) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(query.toLowerCase())) ||
        tool.category.toLowerCase().includes(query.toLowerCase())
    );

    // Group filtered by category
    const categories = [...new Set(filtered.map((t) => t.category))] as Category[];
    const secs = categories.map((cat) => ({
      label: cat,
      items: filtered.filter((t) => t.category === cat),
    }));

    return { sections: secs, flatItems: filtered };
  }, [query, favorites, recent]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selected = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      selected?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (flatItems.length > 0) {
        setOpen(false);
        router.push(flatItems[selectedIndex].route);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  let globalIndex = -1;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 data-[state=open]:animate-[fade-in-up_0.1s_ease-out]" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/4 -translate-x-1/2 -translate-y-1/4 w-[90vw] max-w-lg bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[60vh] data-[state=open]:animate-[fade-in-up_0.15s_ease-out]">
          <VisuallyHidden.Root>
            <DialogPrimitive.Title>Command Palette</DialogPrimitive.Title>
            <DialogPrimitive.Description>Search and navigate to tools</DialogPrimitive.Description>
          </VisuallyHidden.Root>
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

          {flatItems.length === 0 && (
            <div className="p-6 text-center text-muted-foreground text-sm">
              No results found.
            </div>
          )}

          {flatItems.length > 0 && (
            <div className="flex-1 overflow-y-auto p-2" ref={listRef}>
              {sections.map((section) => {
                if (section.items.length === 0) return null;
                return (
                  <div key={section.label} className="mb-1">
                    <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {section.label}
                    </div>
                    {section.items.map((tool) => {
                      globalIndex++;
                      const currentIndex = globalIndex;
                      const isSelected = currentIndex === selectedIndex;
                      return (
                        <div
                          key={`${section.label}-${tool.id}`}
                          data-index={currentIndex}
                          className={`flex items-center px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "text-foreground hover:bg-muted"
                          }`}
                          onClick={() => {
                            setOpen(false);
                            router.push(tool.route);
                          }}
                          onMouseEnter={() => setSelectedIndex(currentIndex)}
                        >
                          <tool.icon
                            className={`w-4 h-4 mr-3 shrink-0 ${
                              isSelected ? "text-primary-foreground" : "text-muted-foreground"
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{tool.name}</div>
                            <div
                              className={`text-xs truncate ${
                                isSelected
                                  ? "text-primary-foreground/80"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {tool.description}
                            </div>
                          </div>
                          {!isSelected && (
                            <span className="ml-2 px-1.5 py-0.5 text-[10px] font-medium rounded bg-muted text-muted-foreground shrink-0">
                              {tool.category}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
