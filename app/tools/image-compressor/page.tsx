"use client";

import { useState, useRef } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { UploadCloud, Download, Image as ImageIcon, Trash2 } from "lucide-react";

const tool = tools.find((t) => t.id === "image-compressor")!;

export default function ImageCompressorPage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<number | null>(null);
  
  const [quality, setQuality] = useState(0.8);
  const [isProcessing, setIsProcessing] = useState(false);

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
    
    // Automatically compress upon upload with default quality
    compressImage(url, file.type, quality);
  };

  const compressImage = (imageUrl: string, type: string, qualityValue: number) => {
    setIsProcessing(true);
    
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsProcessing(false);
        return;
      }
      
      ctx.drawImage(img, 0, 0);
      
      // Force jpeg or webp to apply quality. PNG doesn't support quality parameter in toDataURL
      const outputType = type === "image/png" ? "image/jpeg" : type;
      
      const dataUrl = canvas.toDataURL(outputType, qualityValue);
      setCompressedUrl(dataUrl);
      
      // Calculate approximate size in bytes of base64
      // Base64 size formula: (string length * 3/4) - padding
      const padding = (dataUrl.match(/=*$/)?.[0].length || 0);
      const sizeInBytes = (dataUrl.length * (3 / 4)) - padding;
      
      // Adjust for the data URL scheme header size (e.g. data:image/jpeg;base64,)
      const headerLength = dataUrl.indexOf(",") + 1;
      const actualBytes = sizeInBytes - (headerLength * 0.75);
      
      setCompressedSize(actualBytes);
      setIsProcessing(false);
    };
    img.onerror = () => {
      setIsProcessing(false);
    };
  };

  const handleQualityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuality = parseFloat(e.target.value);
    setQuality(newQuality);
    
    if (originalPreview && originalFile) {
      compressImage(originalPreview, originalFile.type, newQuality);
    }
  };

  const handleClear = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    setOriginalFile(null);
    setOriginalPreview(null);
    setCompressedUrl(null);
    setCompressedSize(null);
    setQuality(0.8);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getSavings = () => {
    if (!originalFile || !compressedSize) return 0;
    const savings = ((originalFile.size - compressedSize) / originalFile.size) * 100;
    return savings > 0 ? savings : 0;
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
              Drag and drop an image here, or click to select a file from your device.
              Files are processed completely offline.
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
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-card border border-border p-4 rounded-xl shadow-sm">
              <div className="flex-1 mr-4">
                <label className="flex justify-between text-sm font-medium mb-2">
                  <span>Compression Quality</span>
                  <span>{Math.round(quality * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={quality}
                  onChange={handleQualityChange}
                  className="w-full accent-primary"
                />
              </div>
              <button
                onClick={handleClear}
                className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors flex items-center gap-2"
                title="Clear"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline text-sm font-medium">Clear</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Original */}
              <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col">
                <div className="px-4 py-3 bg-muted border-b border-border flex justify-between items-center">
                  <h3 className="font-medium text-sm flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" /> Original
                  </h3>
                  <span className="text-xs font-mono font-medium bg-background px-2 py-1 rounded">
                    {formatSize(originalFile?.size || 0)}
                  </span>
                </div>
                <div className="flex-1 bg-black/5 dark:bg-white/5 flex items-center justify-center p-4 min-h-75">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={originalPreview} alt="Original" className="max-w-full max-h-100 object-contain rounded shadow-sm" />
                </div>
              </div>

              {/* Compressed */}
              <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col relative">
                <div className="px-4 py-3 bg-muted border-b border-border flex justify-between items-center">
                  <h3 className="font-medium text-sm flex items-center gap-2 text-primary">
                    <ImageIcon className="w-4 h-4" /> Compressed
                  </h3>
                  <div className="flex items-center gap-2 text-xs font-mono font-medium">
                    {compressedSize && originalFile && compressedSize < originalFile.size && (
                      <span className="text-green-500 bg-green-500/10 px-2 py-1 rounded hidden sm:inline-block">
                        -{getSavings().toFixed(1)}%
                      </span>
                    )}
                    <span className="bg-primary/10 text-primary px-2 py-1 rounded">
                      {compressedSize ? formatSize(compressedSize) : "Processing..."}
                    </span>
                  </div>
                </div>
                <div className="flex-1 bg-black/5 dark:bg-white/5 flex items-center justify-center p-4 min-h-75">
                  {isProcessing ? (
                    <div className="animate-pulse text-muted-foreground text-sm font-medium">Processing...</div>
                  ) : (
                    compressedUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={compressedUrl} alt="Compressed" className="max-w-full max-h-100 object-contain rounded shadow-sm" />
                    )
                  )}
                </div>
                
                {compressedUrl && (
                  <div className="p-4 border-t border-border bg-card flex justify-end">
                    <a
                      href={compressedUrl}
                      download={`compressed-${originalFile?.name.replace(/\.[^/.]+$/, "")}.jpg`}
                      className="px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg text-sm transition-colors shadow-sm flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </a>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
