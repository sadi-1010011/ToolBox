"use client";

import Link from "next/link";
import { Tool } from "@/lib/registry";
import { useAppStore } from "@/lib/store";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolCardProps {
  tool: Tool;
  compact?: boolean;
}

export function ToolCard({ tool, compact = false }: ToolCardProps) {
  const { isFavorite, toggleFavorite } = useAppStore();
  const favorite = isFavorite(tool.id);

  return (
    <div className="relative group border border-border rounded-lg bg-card p-4 hover:border-primary/50 hover:shadow-sm transition-all flex flex-col h-full">
      <Link href={tool.route} className="absolute inset-0 z-10">
        <span className="sr-only">Go to {tool.name}</span>
      </Link>
      
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 bg-muted rounded-md text-foreground">
          <tool.icon className="w-5 h-5" />
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(tool.id);
          }}
          className="z-20 p-2 text-muted-foreground hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary rounded-md"
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Star className={cn("w-4 h-4", favorite && "fill-primary text-primary")} />
        </button>
      </div>
      
      <h3 className="font-semibold text-base mb-1 text-foreground">{tool.name}</h3>
      {!compact && (
        <p className="text-sm text-muted-foreground line-clamp-2 mt-auto">
          {tool.description}
        </p>
      )}
    </div>
  );
}
