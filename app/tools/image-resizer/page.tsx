"use client";

import { useState, useRef, useEffect } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { UploadCloud, Download, Image as ImageIcon, Trash2, Lock, Unlock } from "lucide-react";

const tool = tools.find((t) => t.id === "image-resizer")!;

export default function ImageResizerPage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [originalDimensions, setOriginalDimensions] = useState<{ w: number; h: number } | null>(null);
  
  const [resizedUrl, setResizedUrl] = useState<string | null>(null);
  
  const [width, setWidth] = useState<string>("800");
  const [height, setHeight] = useState<string>("600");
  const [maintainAspect, setMaintainAspect] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    setOriginalFile(file);
    const url = URL.createObjectURL(file);
    setOriginalPreview(url);
    
    const img = new Image();
    img.src = url;
    img.onload = () => {
      setOriginalDimensions({ w: img.width, h: img.height });
      setWidth(img.width.toString());
      setHeight(img.height.toString());
      resizeImage(url, file.type, img.width, img.height);
    };
  };

  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setWidth(val);
    
    const wNum = parseInt(val, 10);
    if (!isNaN(wNum) && wNum > 0 && maintainAspect && originalDimensions) {
      const ratio = originalDimensions.h / originalDimensions.w;
      const newH = Math.round(wNum * ratio);
      setHeight(newH.toString());
    }
  };

  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHeight(val);
    
    const hNum = parseInt(val, 10);
    if (!isNaN(hNum) && hNum > 0 && maintainAspect && originalDimensions) {
      const ratio = originalDimensions.w / originalDimensions.h;
      const newW = Math.round(hNum * ratio);
      setWidth(newW.toString());
    }
  };

  const toggleAspect = () => {
    setMaintainAspect(!maintainAspect);
  };

  const resizeImage = (imageUrl: string, type: string, targetW: number, targetH: number) => {
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const dataUrl = canvas.toDataURL(type);
      setResizedUrl(dataUrl);
    };
  };

  // Debounce the resizing operation to avoid lag while typing
  useEffect(() => {
    if (!originalPreview || !originalFile) return;
    
    const w = parseInt(width, 10);
    const h = parseInt(height, 10);
    
    if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return;

    const timer = setTimeout(() => {
      resizeImage(originalPreview, originalFile.type, w, h);
    }, 300);

    return () => clearTimeout(timer);
  }, [width, height, originalPreview, originalFile]);

  const applyPreset = (scale: number) => {
    if (!originalDimensions) return;
    const newW = Math.round(originalDimensions.w * scale);
    const newH = Math.round(originalDimensions.h * scale);
    setWidth(newW.toString());
    setHeight(newH.toString());
  };

  const handleClear = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    setOriginalFile(null);
    setOriginalPreview(null);
    setOriginalDimensions(null);
    setResizedUrl(null);
    setWidth("");
    setHeight("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        {!originalPreview ? (
          <div 
            className="bg-card border-2 border-dashed border-border rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-muted/50 transition-colors shadow-sm min-h-100"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Upload an Image</h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              Select an image to resize. All processing happens securely in your browser.
            </p>
            <button className="px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg text-sm transition-colors shadow-sm">
              Select Image
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Controls sidebar */}
            <div className="lg:col-span-1 bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col gap-6">
              
              <div className="flex justify-between items-center pb-4 border-b border-border">
                <h3 className="font-semibold text-foreground">Resize Options</h3>
                <button
                  onClick={handleClear}
                  className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                  title="Clear"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-1.5">
                    <label className="text-sm font-medium text-foreground">Width (px)</label>
                    <input
                      type="number"
                      value={width}
                      onChange={handleWidthChange}
                      className="w-full px-3 py-2 bg-muted border-none rounded-lg text-sm font-mono focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                  
                  <div className="flex flex-col justify-end pb-2">
                    <button
                      onClick={toggleAspect}
                      className={`p-1.5 rounded transition-colors ${maintainAspect ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted'}`}
                      title={maintainAspect ? "Unlock aspect ratio" : "Lock aspect ratio"}
                    >
                      {maintainAspect ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <label className="text-sm font-medium text-foreground">Height (px)</label>
                    <input
                      type="number"
                      value={height}
                      onChange={handleHeightChange}
                      className="w-full px-3 py-2 bg-muted border-none rounded-lg text-sm font-mono focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                </div>

                {originalDimensions && (
                  <p className="text-xs text-muted-foreground font-mono">
                    Original: {originalDimensions.w} &times; {originalDimensions.h}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">Quick Presets</label>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => applyPreset(0.25)} className="px-3 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-xs transition-colors">25%</button>
                  <button onClick={() => applyPreset(0.5)} className="px-3 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-xs transition-colors">50%</button>
                  <button onClick={() => applyPreset(0.75)} className="px-3 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-xs transition-colors">75%</button>
                  <button onClick={() => applyPreset(2)} className="px-3 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-xs transition-colors">200%</button>
                </div>
              </div>

              {resizedUrl && (
                <div className="mt-auto pt-4">
                  <a
                    href={resizedUrl}
                    download={`resized-${originalFile?.name}`}
                    className="w-full py-2.5 bg-primary text-primary-foreground font-medium rounded-lg text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download Resized
                  </a>
                </div>
              )}
            </div>

            {/* Preview area */}
            <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col">
              <div className="px-4 py-3 bg-muted border-b border-border flex justify-between items-center">
                <h3 className="font-medium text-sm flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> Preview
                </h3>
                {width && height && (
                  <span className="text-xs font-mono font-medium bg-background px-2 py-1 rounded">
                    {width} &times; {height}
                  </span>
                )}
              </div>
              <div className="flex-1 bg-black/5 dark:bg-white/5 flex items-center justify-center p-4 min-h-100">
                {resizedUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={resizedUrl} alt="Resized" className="max-w-full max-h-125 object-contain shadow-sm bg-white dark:bg-transparent" />
                ) : (
                  <div className="animate-pulse text-muted-foreground text-sm font-medium">Processing...</div>
                )}
              </div>
            </div>

          </div>
        )}

      </div>
    </ToolLayout>
  );
}
