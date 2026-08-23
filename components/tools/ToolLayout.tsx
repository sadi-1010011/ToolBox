"use client";

import { Tool } from "@/lib/registry";
import { useAppStore } from "@/lib/store";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

interface ToolLayoutProps {
  tool: Tool;
  children: React.ReactNode;
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  const { isFavorite, toggleFavorite, addRecent } = useAppStore();
  const favorite = isFavorite(tool.id);

  // Add to recent when mounted
  useEffect(() => {
    addRecent(tool.id);
  }, [tool.id, addRecent]);

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-300">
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
          onClick={() => toggleFavorite(tool.id)}
          className="p-2 border border-border hover:bg-muted text-muted-foreground hover:text-primary transition-colors rounded-lg flex items-center gap-2"
        >
          <Star className={cn("w-5 h-5", favorite && "fill-primary text-primary")} />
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
