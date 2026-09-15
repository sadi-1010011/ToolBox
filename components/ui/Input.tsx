import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  monospace?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, monospace, ...props }, ref) => {
    return (
      <input
        className={cn(
          "w-full px-3 py-2 bg-muted border border-transparent rounded-lg text-sm leading-5 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed",
          error && "ring-2 ring-destructive border-destructive focus:ring-destructive",
          monospace && "font-mono",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  monospace?: boolean;
}

const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, error, monospace, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "w-full p-4 bg-transparent border-none outline-none resize-none text-sm leading-relaxed placeholder:text-muted-foreground disabled:opacity-50 disabled:cursor-not-allowed",
          error && "ring-2 ring-destructive",
          monospace && "font-mono",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
TextArea.displayName = "TextArea";

export { Input, TextArea };
