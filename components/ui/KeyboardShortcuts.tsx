"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X, Keyboard } from "lucide-react";

const shortcuts = [
  { keys: ["⌘", "K"], description: "Open command palette", section: "Navigation" },
  { keys: ["Esc"], description: "Close dialog / command palette", section: "Navigation" },
  { keys: ["↑", "↓"], description: "Navigate command palette results", section: "Navigation" },
  { keys: ["Enter"], description: "Select command palette result", section: "Navigation" },
  { keys: ["?"], description: "Show keyboard shortcuts", section: "General" },
];

export function KeyboardShortcuts() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "?" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const sections = [...new Set(shortcuts.map((s) => s.section))];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 data-[state=open]:animate-[fade-in-up_0.15s_ease-out]" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90vw] max-w-md bg-card border border-border rounded-xl shadow-2xl overflow-hidden data-[state=open]:animate-[fade-in-up_0.2s_ease-out]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-muted-foreground" />
              <DialogPrimitive.Title className="font-semibold text-foreground">
                Keyboard Shortcuts
              </DialogPrimitive.Title>
            </div>
            <DialogPrimitive.Close className="p-1 text-muted-foreground hover:text-foreground rounded transition-colors">
              <X className="w-4 h-4" />
            </DialogPrimitive.Close>
          </div>

          <div className="p-5 space-y-5 max-h-[60vh] overflow-y-auto">
            {sections.map((section) => (
              <div key={section}>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  {section}
                </h3>
                <div className="space-y-2">
                  {shortcuts
                    .filter((s) => s.section === section)
                    .map((shortcut, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between py-1.5"
                      >
                        <span className="text-sm text-foreground">
                          {shortcut.description}
                        </span>
                        <div className="flex items-center gap-1">
                          {shortcut.keys.map((key, ki) => (
                            <kbd
                              key={ki}
                              className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded border bg-muted font-mono text-xs font-medium text-muted-foreground"
                            >
                              {key}
                            </kbd>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>

          <DialogPrimitive.Description className="px-5 py-3 border-t border-border text-xs text-muted-foreground">
            Press <kbd className="px-1.5 py-0.5 rounded border bg-muted font-mono text-xs">?</kbd> to toggle this panel
          </DialogPrimitive.Description>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
