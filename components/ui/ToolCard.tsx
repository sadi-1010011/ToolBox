"use client";

import Link from "next/link";
import { Tool } from "@/lib/registry";
import { useAppStore } from "@/lib/store";
import { Star, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState, useRef } from "react";

interface ToolCardProps {
  tool: Tool;
  compact?: boolean;
}

export function ToolCard({ tool, compact = false }: ToolCardProps) {
  const { isFavorite, toggleFavorite } = useAppStore();
  const [mounted, setMounted] = useState(false);
  const [animateStar, setAnimateStar] = useState(false);

  const divRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const favorite = mounted ? isFavorite(tool.id) : false;

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleFavorite(tool.id);
    setAnimateStar(true);
    setTimeout(() => setAnimateStar(false), 300);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    divRef.current.style.setProperty("--mouse-x", `${x}px`);
    divRef.current.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      className="group relative flex flex-col h-full rounded-2xl border border-border/50 bg-card/40 backdrop-blur-sm p-5 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/5 hover:border-primary/30 overflow-hidden"
      style={{ animation: "fade-in-up 0.4s ease-out backwards" }}
    >
      {/* Dynamic Cursor Spotlight Effect */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(400px circle at var(--mouse-x, 0) var(--mouse-y, 0), color-mix(in srgb, var(--primary) 10%, transparent), transparent 40%)`,
        }}
      />

      {/* Top Border Glow */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <Link href={tool.route} className="absolute inset-0 z-10 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background">
        <span className="sr-only">Go to {tool.name}</span>
      </Link>

      <div className="relative z-20 flex flex-col h-full pointer-events-none">
        <div className="flex items-start justify-between mb-5 pointer-events-auto">
          {/* Icon Container */}
          <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-muted/50 border border-border/50 text-foreground transition-all duration-500 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary group-hover:shadow-[0_0_20px_color-mix(in_srgb,var(--primary)_40%,transparent)] group-hover:scale-110 group-hover:rotate-3">
            <tool.icon className="w-6 h-6 transition-transform duration-500" />
          </div>

          <button
            onClick={handleToggleFavorite}
            className="p-2 -mr-2 -mt-2 text-muted-foreground hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl transition-colors duration-300 z-30"
            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Star
              className={cn(
                "w-5 h-5 transition-all duration-300",
                favorite && "fill-primary text-primary drop-shadow-[0_0_8px_color-mix(in_srgb,var(--primary)_60%,transparent)]",
                animateStar && "scale-125"
              )}
            />
          </button>
        </div>

        <h3 className="font-semibold text-lg mb-2 text-foreground group-hover:text-primary transition-colors duration-300">
          {tool.name}
        </h3>

        {!compact && (
          <div className="flex-1 flex flex-col justify-between">
            <p className="text-sm text-muted-foreground/80 leading-relaxed line-clamp-2 transition-colors duration-300 group-hover:text-muted-foreground">
              {tool.description}
            </p>

            <div className="mt-6 flex items-center text-xs font-semibold text-primary opacity-0 -translate-x-2 transition-all duration-500 group-hover:opacity-100 group-hover:translate-x-0">
              Open Tool
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform duration-500 group-hover:translate-x-1" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
