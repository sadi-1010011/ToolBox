"use client";

import { useAppStore } from "@/lib/store";
import { Settings as SettingsIcon, Trash2, Monitor, Moon, Sun, Info, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";

const changelog = [
  {
    version: "1.1.0",
    date: "2026-09-16",
    changes: [
      "Added drag & drop file upload to all image tools",
      "New keyboard shortcuts help panel (press ?)",
      "Improved command palette with category grouping",
      "Added confirmation dialogs for destructive actions",
      "Toast notifications for all user actions",
      "Enhanced card hover animations and focus states",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-09-15",
    changes: [
      "Initial release with 23 utility tools",
      "Offline-first PWA support",
      "Dark mode and theme support",
      "Favorites and recent tools tracking",
      "Command palette (⌘K)",
    ],
  },
];

export default function SettingsPage() {
  const { settings, setTheme, clearRecent, clearFavorites, resetAll } = useAppStore();
  const [mounted, setMounted] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  }>({ open: false, title: "", description: "", confirmLabel: "", onConfirm: () => {} });

  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const openConfirm = (
    title: string,
    description: string,
    confirmLabel: string,
    onConfirm: () => void
  ) => {
    setConfirmDialog({ open: true, title, description, confirmLabel, onConfirm });
  };

  return (
    <div
      className="space-y-8 max-w-2xl"
      style={{ animation: "fade-in-up 0.4s ease-out" }}
    >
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
                onClick={() => {
                  setTheme(t.id as Parameters<typeof setTheme>[0]);
                  toast(`Theme set to ${t.label}`, "success");
                }}
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200",
                  settings.theme === t.id
                    ? "border-primary bg-primary/5 text-primary scale-[1.02]"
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
              <Button
                variant="secondary"
                onClick={() =>
                  openConfirm(
                    "Clear Recent Tools",
                    "This will remove your entire recently used tools history. This action cannot be undone.",
                    "Clear Recent",
                    () => {
                      clearRecent();
                      toast("Recent history cleared", "success");
                    }
                  )
                }
              >
                Clear Recent
              </Button>
            </div>

            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-medium text-foreground">Clear Favorites</h3>
                <p className="text-sm text-muted-foreground">Remove all tools from your favorites list.</p>
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  openConfirm(
                    "Clear Favorites",
                    "This will remove all tools from your favorites. This action cannot be undone.",
                    "Clear Favorites",
                    () => {
                      clearFavorites();
                      toast("Favorites cleared", "success");
                    }
                  )
                }
              >
                Clear Favorites
              </Button>
            </div>

            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-medium text-destructive">Reset Application</h3>
                <p className="text-sm text-muted-foreground">Clear all local data and restore defaults.</p>
              </div>
              <Button
                variant="destructive"
                onClick={() =>
                  openConfirm(
                    "Reset Application",
                    "This will clear all your favorites, recent tools, and settings. Everything will be restored to defaults. This cannot be undone.",
                    "Reset All Data",
                    () => {
                      resetAll();
                      toast("Application reset to defaults", "success");
                    }
                  )
                }
              >
                Reset All Data
              </Button>
            </div>
          </div>
        </section>

        {/* Changelog */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 border-b border-border pb-2">
            <Sparkles className="w-5 h-5" />
            What&apos;s New
          </h2>

          <div className="space-y-4">
            {changelog.map((release) => (
              <div
                key={release.version}
                className="bg-card border border-border rounded-xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      v{release.version}
                    </span>
                    <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary">
                      {release.version === changelog[0].version ? "Latest" : ""}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono">
                    {release.date}
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {release.changes.map((change, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex items-start gap-2"
                    >
                      <span className="text-primary mt-1.5 shrink-0">•</span>
                      {change}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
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
                <p className="text-sm text-muted-foreground">Version {changelog[0].version}</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              ToolBox is designed as a fast, offline-first digital Swiss Army knife.
              All processing happens directly on your device. Your data is never uploaded
              or shared with any server.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm font-medium">
              <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
              Works offline
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        title={confirmDialog.title}
        description={confirmDialog.description}
        confirmLabel={confirmDialog.confirmLabel}
        onConfirm={confirmDialog.onConfirm}
      />
    </div>
  );
}
