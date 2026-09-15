"use client";

import { useAppStore } from "@/lib/store";
import { tools } from "@/lib/registry";
import { ToolCard } from "@/components/ui/ToolCard";
import { Star } from "lucide-react";
import { useState, useEffect, useMemo } from "react";

export default function FavoritesPage() {
  const { favorites } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const favoriteTools = useMemo(() => {
    if (!mounted) return [];
    return favorites.map((id) => tools.find((t) => t.id === id)).filter(Boolean) as typeof tools;
  }, [favorites, mounted]);

  if (!mounted) return null;

  return (
    <div
      className="space-y-8"
      style={{ animation: "fade-in-up 0.4s ease-out" }}
    >
      <header>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Favorites</h1>
        <p className="text-muted-foreground">Your most frequently used tools.</p>
      </header>

      {favoriteTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {favoriteTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center border border-dashed border-border rounded-xl bg-card/50">
          <div className="p-4 bg-muted rounded-full mb-4">
            <Star className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No favorites yet</h2>
          <p className="text-muted-foreground max-w-sm">
            Click the star icon on any tool to add it to your favorites for quick access.
          </p>
        </div>
      )}
    </div>
  );
}
