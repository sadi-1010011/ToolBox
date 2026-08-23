"use client";

import { useState, useRef } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { UploadCloud, Download, FileImage, Trash2, ArrowRight } from "lucide-react";

const tool = tools.find((t) => t.id === "image-converter")!;

type OutputFormat = "image/png" | "image/jpeg" | "image/webp";

export default function ImageConverterPage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [targetFormat, setTargetFormat] = useState<OutputFormat>("image/png");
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
    
    // Auto convert to selected format
    convertImage(url, targetFormat);
  };

  const convertImage = (imageUrl: string, format: OutputFormat) => {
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
      
      // If converting to JPEG, fill background with white (since JPEG doesn't support transparency)
      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      
      ctx.drawImage(img, 0, 0);
      
      const dataUrl = canvas.toDataURL(format, 0.9); // using 0.9 quality for lossy formats
      setConvertedUrl(dataUrl);
      setIsProcessing(false);
    };
    img.onerror = () => {
      setIsProcessing(false);
    };
  };

  const handleFormatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const format = e.target.value as OutputFormat;
    setTargetFormat(format);
    
    if (originalPreview) {
      convertImage(originalPreview, format);
    }
  };

  const handleClear = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    setOriginalFile(null);
    setOriginalPreview(null);
    setConvertedUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getFormatLabel = (mimeType: string) => {
    if (mimeType === "image/png") return "PNG";
    if (mimeType === "image/jpeg") return "JPG";
    if (mimeType === "image/webp") return "WebP";
    return mimeType.split('/')[1]?.toUpperCase() || mimeType;
  };

  const getFileExtension = (mimeType: string) => {
    if (mimeType === "image/jpeg") return "jpg";
    return mimeType.split('/')[1] || "png";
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
              Convert your images between PNG, JPG, and WebP instantly directly in your browser.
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
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-card border border-border p-4 rounded-xl shadow-sm">
              
              <div className="flex-1 w-full flex items-center gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1 text-muted-foreground">Original Format</label>
                  <div className="px-4 py-2 bg-muted rounded-lg font-medium text-foreground">
                    {getFormatLabel(originalFile?.type || "")}
                  </div>
                </div>

                <ArrowRight className="w-5 h-5 text-muted-foreground mt-6" />

                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1 text-foreground">Target Format</label>
                  <select
                    value={targetFormat}
                    onChange={handleFormatChange}
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg font-medium text-foreground focus:ring-2 focus:ring-primary outline-none"
                  >
                    <option value="image/png">PNG</option>
                    <option value="image/jpeg">JPG</option>
                    <option value="image/webp">WebP</option>
                  </select>
                </div>
              </div>

              <div className="w-full sm:w-auto flex justify-end">
                <button
                  onClick={handleClear}
                  className="p-2 sm:px-4 sm:py-2 text-destructive bg-destructive/10 hover:bg-destructive/20 rounded-lg transition-colors flex items-center gap-2 font-medium"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Start Over</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Original */}
              <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col">
                <div className="px-4 py-3 bg-muted border-b border-border flex justify-between items-center">
                  <h3 className="font-medium text-sm flex items-center gap-2">
                    <FileImage className="w-4 h-4" /> Original Image
                  </h3>
                </div>
                <div className="flex-1 bg-black/5 dark:bg-white/5 flex items-center justify-center p-4 min-h-75">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={originalPreview} alt="Original" className="max-w-full max-h-100 object-contain rounded shadow-sm bg-white dark:bg-transparent" />
                </div>
              </div>

              {/* Converted */}
              <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col relative">
                <div className="px-4 py-3 bg-muted border-b border-border flex justify-between items-center">
                  <h3 className="font-medium text-sm flex items-center gap-2 text-primary">
                    <FileImage className="w-4 h-4" /> Converted Image
                  </h3>
                  <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-mono font-medium">
                    {getFormatLabel(targetFormat)}
                  </span>
                </div>
                <div className="flex-1 bg-black/5 dark:bg-white/5 flex items-center justify-center p-4 min-h-75">
                  {isProcessing ? (
                    <div className="animate-pulse text-muted-foreground text-sm font-medium">Processing...</div>
                  ) : (
                    convertedUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={convertedUrl} alt="Converted" className="max-w-full max-h-100 object-contain rounded shadow-sm bg-white dark:bg-transparent" />
                    )
                  )}
                </div>
                
                {convertedUrl && (
                  <div className="p-4 border-t border-border bg-card flex justify-end">
                    <a
                      href={convertedUrl}
                      download={`converted-${originalFile?.name.replace(/\.[^/.]+$/, "")}.${getFileExtension(targetFormat)}`}
                      className="px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg text-sm transition-colors shadow-sm flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download {getFormatLabel(targetFormat)}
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
