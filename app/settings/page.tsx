"use client";

import { useAppStore } from "@/lib/store";
import { Settings as SettingsIcon, Trash2, Monitor, Moon, Sun, Info } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { settings, setTheme, clearRecent, clearFavorites, resetAll } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle theme changes
  useEffect(() => {
    if (!mounted) return;
    const root = window.document.documentElement;
    
    if (settings.theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
      root.classList.remove("light", "dark");
      root.classList.add(systemTheme);
    } else {
      root.classList.remove("light", "dark");
      root.classList.add(settings.theme);
    }
  }, [settings.theme, mounted]);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl">
      <header>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your ToolBox preferences.</p>
      </header>

      <div className="space-y-6">
        {/* Appearance */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 border-b border-border pb-2">
            <Monitor className="w-5 h-5" />
            Appearance
          </h2>
          
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "light", label: "Light", icon: Sun },
              { id: "dark", label: "Dark", icon: Moon },
              { id: "system", label: "System", icon: Monitor },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as Parameters<typeof setTheme>[0])}
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                  settings.theme === t.id
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border bg-card hover:bg-muted text-muted-foreground"
                )}
              >
                <t.icon className="w-6 h-6 mb-2" />
                <span className="text-sm font-medium">{t.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Data */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 border-b border-border pb-2">
            <Trash2 className="w-5 h-5" />
            Data & Privacy
          </h2>
          
          <div className="bg-card border border-border rounded-xl divide-y divide-border">
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-medium text-foreground">Clear Recent Tools</h3>
                <p className="text-sm text-muted-foreground">Remove history of recently opened tools.</p>
              </div>
              <button
                onClick={clearRecent}
                className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-sm transition-colors shrink-0"
              >
                Clear Recent
              </button>
            </div>
            
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-medium text-foreground">Clear Favorites</h3>
                <p className="text-sm text-muted-foreground">Remove all tools from your favorites list.</p>
              </div>
              <button
                onClick={clearFavorites}
                className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-sm transition-colors shrink-0"
              >
                Clear Favorites
              </button>
            </div>

            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-medium text-destructive">Reset Application</h3>
                <p className="text-sm text-muted-foreground">Clear all local data and restore defaults.</p>
              </div>
              <button
                onClick={resetAll}
                className="px-4 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive font-medium rounded-lg text-sm transition-colors shrink-0"
              >
                Reset All Data
              </button>
            </div>
          </div>
        </section>

        {/* Application Info */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 border-b border-border pb-2">
            <Info className="w-5 h-5" />
            About
          </h2>
          
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <SettingsIcon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-lg">ToolBox</h3>
                <p className="text-sm text-muted-foreground">Version 1.0.0</p>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              ToolBox is designed as a fast, offline-first digital Swiss Army knife.
              All processing happens directly on your device. Your data is never uploaded
              or shared with any server.
            </p>
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 text-sm font-medium">
              <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
              Works offline
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
