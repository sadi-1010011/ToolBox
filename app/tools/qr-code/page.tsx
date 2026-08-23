"use client";

import { useState, useRef } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Download, QrCode as QrCodeIcon, Palette } from "lucide-react";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import { cn } from "@/lib/utils";

const tool = tools.find((t) => t.id === "qr-code")!;

export default function QrCodePage() {
  const [value, setValue] = useState("https://example.com");
  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("H");
  const [includeMargin, setIncludeMargin] = useState(true);
  
  const [downloadFormat, setDownloadFormat] = useState<"png" | "svg">("png");

  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    if (downloadFormat === "png") {
      const canvas = canvasRef.current?.querySelector("canvas");
      if (canvas) {
        const url = canvas.toDataURL("image/png");
        downloadUrl(url, "qrcode.png");
      }
    } else {
      const svg = svgRef.current?.querySelector("svg");
      if (svg) {
        const svgData = new XMLSerializer().serializeToString(svg);
        const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        downloadUrl(url, "qrcode.svg");
        URL.revokeObjectURL(url);
      }
    }
  };

  const downloadUrl = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        <div className="flex flex-col lg:flex-row gap-6">
          
          {/* Configuration Panel */}
          <div className="flex-1 space-y-6">
            
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
              <h3 className="font-semibold text-lg text-foreground flex items-center gap-2 mb-4">
                <QrCodeIcon className="w-5 h-5" /> Content
              </h3>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Text or URL</label>
                <textarea
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none font-mono text-sm resize-y min-h-25 text-foreground"
                  placeholder="https://example.com"
                />
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-6">
              <h3 className="font-semibold text-lg text-foreground flex items-center gap-2 mb-4">
                <Palette className="w-5 h-5" /> Appearance
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground block">Size (px)</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="128"
                      max="1024"
                      step="8"
                      value={size}
                      onChange={(e) => setSize(parseInt(e.target.value))}
                      className="flex-1 accent-primary"
                    />
                    <span className="text-sm font-mono bg-muted px-2 py-1 rounded w-16 text-center">{size}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground block">Error Correction</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as "L" | "M" | "Q" | "H")}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm text-foreground"
                  >
                    <option value="L">Low (7%)</option>
                    <option value="M">Medium (15%)</option>
                    <option value="Q">Quartile (25%)</option>
                    <option value="H">High (30%)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground block">Foreground Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                    />
                    <input
                      type="text"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="flex-1 px-3 py-2 bg-background border border-border rounded-lg font-mono text-sm uppercase text-foreground"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground block">Background Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="flex-1 px-3 py-2 bg-background border border-border rounded-lg font-mono text-sm uppercase text-foreground"
                    />
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2 pt-2">
                  <label className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={includeMargin}
                      onChange={(e) => setIncludeMargin(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                    />
                    <span className="text-sm font-medium text-foreground">Include Quiet Zone Margin</span>
                  </label>
                </div>

              </div>
            </div>

          </div>

          {/* Preview Panel */}
          <div className="w-full lg:w-96 shrink-0 flex flex-col gap-6">
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col items-center">
              <h3 className="font-semibold text-lg text-foreground w-full mb-6">Preview</h3>
              
              <div className="bg-muted rounded-xl p-4 sm:p-8 flex items-center justify-center w-full min-h-75 overflow-hidden">
                <div 
                  className="bg-white rounded-lg shadow-sm transition-all flex items-center justify-center p-2"
                  style={{ backgroundColor: bgColor }}
                >
                  {/* Invisible elements to generate actual outputs but keep preview scaled */}
                  
                  {/* Actual Scaled Preview */}
                  {value ? (
                    <QRCodeSVG
                      value={value}
                      size={200}
                      fgColor={fgColor}
                      bgColor={bgColor}
                      level={level}
                      includeMargin={includeMargin}
                    />
                  ) : (
                    <div className="w-50 h-50 flex items-center justify-center border-2 border-dashed border-border rounded text-muted-foreground text-sm text-center p-4">
                      Enter content to generate QR code
                    </div>
                  )}
                  
                  {/* Hidden high-res canvas/svg for downloading */}
                  <div className="hidden" ref={canvasRef}>
                    <QRCodeCanvas
                      value={value || " "}
                      size={size}
                      fgColor={fgColor}
                      bgColor={bgColor}
                      level={level}
                      includeMargin={includeMargin}
                    />
                  </div>
                  <div className="hidden" ref={svgRef}>
                    <QRCodeSVG
                      value={value || " "}
                      size={size}
                      fgColor={fgColor}
                      bgColor={bgColor}
                      level={level}
                      includeMargin={includeMargin}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
              <h3 className="font-semibold text-lg text-foreground">Export</h3>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setDownloadFormat("png")}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-sm font-medium transition-colors border",
                    downloadFormat === "png" 
                      ? "bg-primary text-primary-foreground border-primary" 
                      : "bg-background text-foreground border-border hover:bg-muted"
                  )}
                >
                  PNG
                </button>
                <button
                  onClick={() => setDownloadFormat("svg")}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-sm font-medium transition-colors border",
                    downloadFormat === "svg" 
                      ? "bg-primary text-primary-foreground border-primary" 
                      : "bg-background text-foreground border-border hover:bg-muted"
                  )}
                >
                  SVG (Vector)
                </button>
              </div>

              <button
                onClick={handleDownload}
                disabled={!value}
                className="w-full py-3 bg-primary text-primary-foreground font-medium rounded-lg shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
              >
                <Download className="w-5 h-5" />
                Download {downloadFormat.toUpperCase()}
              </button>
            </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
