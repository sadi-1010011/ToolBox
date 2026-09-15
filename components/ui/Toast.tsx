"use client";

import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = React.createContext<ToastContextValue | undefined>(undefined);

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

const variantIcon: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle2 className="w-4 h-4 text-success shrink-0" />,
  error: <AlertCircle className="w-4 h-4 text-destructive shrink-0" />,
  info: <Info className="w-4 h-4 text-primary shrink-0" />,
};

const variantStyles: Record<ToastVariant, string> = {
  success: "border-success/20",
  error: "border-destructive/20",
  info: "border-primary/20",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const addToast = React.useCallback((message: string, variant: ToastVariant = "success") => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { id, message, variant }]);
  }, []);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      <ToastPrimitive.Provider swipeDirection="right" duration={2500}>
        {children}
        {toasts.map((t) => (
          <ToastPrimitive.Root
            key={t.id}
            className={cn(
              "bg-card border rounded-lg shadow-lg p-4 flex items-center gap-3 min-w-70 max-w-100",
              "data-[state=open]:animate-[toast-slide-in_0.3s_ease-out]",
              "data-[state=closed]:animate-[toast-slide-out_0.2s_ease-in]",
              "data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)",
              "data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform",
              "data-[swipe=end]:animate-[toast-swipe-out_0.2s_ease-out]",
              variantStyles[t.variant]
            )}
            onOpenChange={(open) => {
              if (!open) removeToast(t.id);
            }}
          >
            {variantIcon[t.variant]}
            <ToastPrimitive.Description className="text-sm text-foreground flex-1">
              {t.message}
            </ToastPrimitive.Description>
            <ToastPrimitive.Close className="p-1 text-muted-foreground hover:text-foreground rounded transition-colors">
              <X className="w-3.5 h-3.5" />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-100 flex flex-col gap-2 w-auto max-w-100 outline-none" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}
