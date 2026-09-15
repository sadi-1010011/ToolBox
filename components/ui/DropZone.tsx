"use client";

import * as React from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

interface DropZoneProps {
  onFileDrop: (file: File) => void;
  accept?: string;
  label?: string;
  description?: string;
  className?: string;
}

export function DropZone({
  onFileDrop,
  accept = "image/*",
  label = "Upload a File",
  description = "Drag and drop, or click to select. All processing happens in your browser.",
  className,
}: DropZoneProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const dragCounter = React.useRef(0);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileDrop(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileDrop(file);
    }
  };

  return (
    <div
      className={cn(
        "bg-card border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 shadow-sm min-h-100",
        isDragging
          ? "border-primary bg-primary/5 scale-[1.01]"
          : "border-border hover:bg-muted/50 hover:border-muted-foreground/30",
        className
      )}
      style={isDragging ? { animation: "drop-zone-pulse 1.5s ease-in-out infinite" } : undefined}
      onClick={() => fileInputRef.current?.click()}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div
        className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors",
          isDragging ? "bg-primary/20 text-primary" : "bg-primary/10 text-primary"
        )}
      >
        <UploadCloud
          className={cn("w-8 h-8 transition-transform", isDragging && "scale-110")}
        />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{label}</h3>
      <p className="text-muted-foreground text-sm max-w-sm mb-6">{description}</p>
      <Button variant="primary" size="md" type="button" onClick={(e) => e.stopPropagation()}>
        Select File
      </Button>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept={accept}
        onChange={handleFileChange}
      />
    </div>
  );
}
