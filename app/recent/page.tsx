"use client";

import { useAppStore } from "@/lib/store";
import { tools } from "@/lib/registry";
import { ToolCard } from "@/components/ui/ToolCard";
import { Clock, Trash2 } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";

export default function RecentPage() {
  const { recent, clearRecent } = useAppStore();
  const [mounted, setMounted] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const recentTools = useMemo(() => {
    if (!mounted) return [];
    return recent
      .map((r) => tools.find((t) => t.id === r.id))
      .filter(Boolean) as typeof tools;
  }, [recent, mounted]);

  if (!mounted) return null;

  return (
    <div
      className="space-y-8"
      style={{ animation: "fade-in-up 0.4s ease-out" }}
    >
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Recent</h1>
          <p className="text-muted-foreground">Tools you&apos;ve used recently.</p>
        </div>
        {recentTools.length > 0 && (
          <Button
            variant="destructive"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 className="w-4 h-4" />
            Clear History
          </Button>
        )}
      </header>

      {recentTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {recentTools.map((tool, idx) => (
            <ToolCard key={`${tool.id}-${idx}`} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center border border-dashed border-border rounded-xl bg-card/50">
          <div className="p-4 bg-muted rounded-full mb-4">
            <Clock className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No recent tools</h2>
          <p className="text-muted-foreground max-w-sm">
            Tools you open will automatically appear here for quick access.
          </p>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Clear History"
        description="This will remove your entire recently used tools history. This action cannot be undone."
        confirmLabel="Clear History"
        onConfirm={() => {
          clearRecent();
          toast("Recent history cleared", "success");
        }}
      />
    </div>
  );
}
