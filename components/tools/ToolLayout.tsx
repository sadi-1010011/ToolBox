"use client";

import Link from "next/link";
import { Tool } from "@/lib/registry";
import { useAppStore } from "@/lib/store";
import { Star, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface ToolLayoutProps {
  tool: Tool;
  children: React.ReactNode;
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  const { isFavorite, toggleFavorite, addRecent } = useAppStore();
  const [mounted, setMounted] = useState(false);
  const [animateStar, setAnimateStar] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const favorite = mounted ? isFavorite(tool.id) : false;

  // Add to recent when mounted
  useEffect(() => {
    addRecent(tool.id);
  }, [tool.id, addRecent]);

  const handleToggleFavorite = () => {
    toggleFavorite(tool.id);
    setAnimateStar(true);
    setTimeout(() => setAnimateStar(false), 300);
  };

  return (
    <div
      className="flex flex-col h-full"
      style={{ animation: "fade-in-up 0.35s ease-out" }}
    >
      {/* Breadcrumb / Back navigation */}
      <nav className="mb-4 flex items-center gap-1 text-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Tools</span>
        </Link>
        <span className="text-muted-foreground/50">/</span>
        <span className="text-foreground font-medium truncate">{tool.name}</span>
      </nav>

      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-xl text-primary">
            <tool.icon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight mb-1">{tool.name}</h1>
            <p className="text-muted-foreground">{tool.description}</p>
          </div>
        </div>

        <button
          onClick={handleToggleFavorite}
          className="p-2 border border-border hover:bg-muted text-muted-foreground hover:text-primary transition-colors rounded-lg flex items-center gap-2"
        >
          <Star
            className={cn(
              "w-5 h-5 transition-all",
              favorite && "fill-primary text-primary"
            )}
            style={
              animateStar
                ? { animation: "star-pulse 0.3s ease-in-out" }
                : undefined
            }
          />
          <span className="hidden sm:inline text-sm font-medium">
            {favorite ? "Favorited" : "Favorite"}
          </span>
        </button>
      </div>

      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}
