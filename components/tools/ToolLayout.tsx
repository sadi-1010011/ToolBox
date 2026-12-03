"use client";

import Link from "next/link";
import { Tool } from "@/lib/registry";
import { useAppStore } from "@/lib/store";
import {
  Star,
  ChevronLeft,
  Maximize2,
  Minimize2,
  Fullscreen,
  Shrink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";

interface ToolLayoutProps {
  tool: Tool;
  children: React.ReactNode;
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  const { isFavorite, toggleFavorite, addRecent } = useAppStore();
  const [mounted, setMounted] = useState(false);
  const [animateStar, setAnimateStar] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isFullscreenView = isExpanded || isNativeFullscreen;

  useEffect(() => {
    setMounted(true);
    setCanFullscreen(
      typeof document !== "undefined" && Boolean(document.fullscreenEnabled)
    );
  }, []);

  const favorite = mounted ? isFavorite(tool.id) : false;

  // Add to recent when mounted
  useEffect(() => {
    addRecent(tool.id);
  }, [tool.id, addRecent]);

  // Sync browser native fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Escape exits expanded view & lock background scroll while expanded
  useEffect(() => {
    if (!isExpanded) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        setIsExpanded(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isExpanded]);

  const handleToggleFavorite = () => {
    toggleFavorite(tool.id);
    setAnimateStar(true);
    setTimeout(() => setAnimateStar(false), 300);
  };

  const handleToggleExpanded = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      setIsExpanded(false);
      return;
    }
    setIsExpanded((prev) => !prev);
  }, []);

  const handleToggleNativeFullscreen = useCallback(async () => {
    if (!containerRef.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fallback to expanded mode if native fullscreen is blocked
      setIsExpanded((prev) => !prev);
    }
  }, []);

  const actionButtons = (
    <div className="flex items-center gap-2 shrink-0">
      <button
        type="button"
        onClick={handleToggleExpanded}
        aria-pressed={isExpanded}
        title={isFullscreenView ? "Exit expanded view (Esc)" : "Expand tool to full window"}
        className={cn(
          "p-2 border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors rounded-lg flex items-center gap-1.5",
          isExpanded && "bg-primary/10 text-primary border-primary/30 hover:bg-primary/15 hover:text-primary"
        )}
      >
        {isFullscreenView ? (
          <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
        ) : (
          <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
        <span className="hidden md:inline text-sm font-medium">
          {isFullscreenView ? "Exit" : "Expand"}
        </span>
      </button>

      {canFullscreen && (
        <button
          type="button"
          onClick={handleToggleNativeFullscreen}
          aria-pressed={isNativeFullscreen}
          title={isNativeFullscreen ? "Exit browser fullscreen (Esc)" : "Enter browser fullscreen"}
          className={cn(
            "p-2 border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors rounded-lg flex items-center gap-1.5",
            isNativeFullscreen && "bg-primary/10 text-primary border-primary/30 hover:bg-primary/15 hover:text-primary"
          )}
        >
          {isNativeFullscreen ? (
            <Shrink className="w-4 h-4 sm:w-5 sm:h-5" />
          ) : (
            <Fullscreen className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
          <span className="hidden lg:inline text-sm font-medium">
            {isNativeFullscreen ? "Exit Full" : "Full Screen"}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={handleToggleFavorite}
        aria-pressed={favorite}
        title={favorite ? "Remove from favorites" : "Add to favorites"}
        className="p-2 border border-border hover:bg-muted text-muted-foreground hover:text-primary transition-colors rounded-lg flex items-center gap-2"
      >
        <Star
          className={cn(
            "w-4 h-4 sm:w-5 sm:h-5 transition-all",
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
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex flex-col",
        isFullscreenView
          ? "fixed inset-0 z-50 bg-background p-4 sm:p-6 overflow-y-auto"
          : "h-full"
      )}
      style={!isFullscreenView ? { animation: "fade-in-up 0.35s ease-out" } : undefined}
    >
      {isFullscreenView ? (
        <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-1.5 bg-primary/10 rounded-lg text-primary shrink-0">
              <tool.icon className="w-5 h-5" />
            </div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">
              {tool.name}
            </h1>
          </div>
          {actionButtons}
        </div>
      ) : (
        <>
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

          <div className="flex items-start justify-between gap-4 mb-8">
            <div className="flex items-center gap-4 min-w-0">
              <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
                <tool.icon className="w-8 h-8" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight mb-1 truncate">{tool.name}</h1>
                <p className="text-muted-foreground">{tool.description}</p>
              </div>
            </div>

            {actionButtons}
          </div>
        </>
      )}

      <div className={cn("flex-1 min-h-0", isFullscreenView && "tool-fullscreen-body")}>
        {children}
      </div>
    </div>
  );
}
