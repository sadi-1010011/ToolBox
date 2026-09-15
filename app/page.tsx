"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Search,
  Code,
  Type,
  Hash,
  ImageIcon,
  FolderOpen,
  Calendar,
  Shield,
  Sparkles,
  LayoutGrid,
} from "lucide-react";
import { tools, categories, Category } from "@/lib/registry";
import { useAppStore } from "@/lib/store";
import { ToolCard } from "@/components/ui/ToolCard";
import { cn } from "@/lib/utils";

const categoryIcons: Record<string, React.ElementType> = {
  All: LayoutGrid,
  Developer: Code,
  Text: Type,
  Numbers: Hash,
  Images: ImageIcon,
  Files: FolderOpen,
  Dates: Calendar,
  Security: Shield,
  Generators: Sparkles,
};

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");

  const { favorites, recent } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesSearch =
        tool.name.toLowerCase().includes(search.toLowerCase()) ||
        tool.description.toLowerCase().includes(search.toLowerCase()) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(search.toLowerCase()));
      const matchesCategory = activeCategory === "All" || tool.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  const favoriteTools = useMemo(() => {
    if (!mounted) return [];
    return favorites.map((id) => tools.find((t) => t.id === id)).filter(Boolean) as typeof tools;
  }, [favorites, mounted]);

  const recentTools = useMemo(() => {
    if (!mounted) return [];
    return recent
      .slice(0, 4)
      .map((r) => tools.find((t) => t.id === r.id))
      .filter(Boolean) as typeof tools;
  }, [recent, mounted]);

  return (
    <div
      className="space-y-10"
      style={{ animation: "fade-in-up 0.4s ease-out" }}
    >
      <header className="mb-8 hidden sm:block">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome to ToolBox</h1>
        <p className="text-muted-foreground">Your local, fast, and private collection of utilities.</p>
      </header>

      {/* Search */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-4 border border-border rounded-xl leading-5 bg-card placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all text-base shadow-sm"
          placeholder="Search tools, formats, or utilities..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="absolute inset-y-0 right-0 pr-3 items-center pointer-events-none hidden sm:flex">
          <kbd className="inline-flex items-center gap-1 rounded border bg-muted px-2 py-0.5 font-mono text-xs font-medium text-muted-foreground">
            <span className="text-xs">⌘</span>K
          </kbd>
        </div>
      </div>

      {/* Categories with icons */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        {(["All", ...categories] as const).map((cat) => {
          const Icon = categoryIcons[cat] || LayoutGrid;
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat as Category | "All")}
              className={cn(
                "whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-1.5",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {cat}
            </button>
          );
        })}
      </div>

      {/* Main Content Areas */}
      {search === "" && activeCategory === "All" ? (
        <>
          {mounted && favoriteTools.length > 0 && (
            <section style={{ animation: "fade-in-up 0.4s ease-out 0.05s both" }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold tracking-tight">Favorites</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {favoriteTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          )}

          {mounted && recentTools.length > 0 && (
            <section style={{ animation: "fade-in-up 0.4s ease-out 0.1s both" }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold tracking-tight">Recently Used</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {recentTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          )}

          <section style={{ animation: "fade-in-up 0.4s ease-out 0.15s both" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold tracking-tight">All Tools</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        </>
      ) : (
        <section style={{ animation: "fade-in-up 0.3s ease-out" }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold tracking-tight">Results</h2>
          </div>
          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-xl">
              No tools found matching your criteria.
            </div>
          )}
        </section>
      )}
    </div>
  );
}
