"use client";

import React, { useState, useMemo, useRef } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Button } from "@/components/ui/Button";
import {
  inspectSvg,
  optimizeSvg,
  svgToReactComponent,
  svgToDataUri,
  OptimizeOptions,
} from "@/lib/svg-utils";
import { cn } from "@/lib/utils";
import {
  Upload,
  Copy,
  Check,
  Download,
  Trash2,
  Sparkles,
  Code2,
  Link as LinkIcon,
  Minimize2,
  AlertCircle,
} from "lucide-react";

const tool = tools.find((t) => t.id === "svg-viewer")!;

const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Sample Toolbox SVG -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" fill="none">
  <metadata>Created for SVG Viewer demo</metadata>
  <rect x="10" y="10" width="100" height="100" rx="24" fill="#2563eb" />
  <path d="M38 62 L54 78 L84 44" stroke="#ffffff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
</svg>`;

type BgMode = "checker" | "light" | "dark" | "slate";
type OutputTab = "minified" | "react" | "datauri";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(2)} KB`;
}

export default function SvgViewerPage() {
  const [svgInput, setSvgInput] = useState<string>(SAMPLE_SVG);
  const [bgMode, setBgMode] = useState<BgMode>("checker");
  const [zoom, setZoom] = useState<number>(100);
  const [outputTab, setOutputTab] = useState<OutputTab>("minified");
  const [componentName, setComponentName] = useState("SvgIcon");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [options, setOptions] = useState<OptimizeOptions>({
    removeComments: true,
    removeMetadata: true,
    removeEditorAttrs: true,
    collapseWhitespace: true,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const info = useMemo(() => inspectSvg(svgInput), [svgInput]);

  const minified = useMemo(() => {
    if (!info.valid) return "";
    return optimizeSvg(svgInput, options);
  }, [svgInput, info.valid, options]);

  const minifiedBytes = useMemo(
    () => (minified ? new Blob([minified]).size : 0),
    [minified]
  );

  const savingsPct = useMemo(() => {
    if (!info.valid || info.originalBytes === 0) return 0;
    return Math.max(
      0,
      Math.round(((info.originalBytes - minifiedBytes) / info.originalBytes) * 100)
    );
  }, [info.valid, info.originalBytes, minifiedBytes]);

  const reactCode = useMemo(() => {
    if (!info.valid) return "";
    const safeName = componentName.replace(/[^a-zA-Z0-9_$]/g, "") || "SvgIcon";
    return svgToReactComponent(minified || svgInput, safeName);
  }, [info.valid, minified, svgInput, componentName]);

  const dataUris = useMemo(() => {
    if (!info.valid) return { encoded: "", base64: "", cssUrl: "" };
    return svgToDataUri(minified || svgInput);
  }, [info.valid, minified, svgInput]);

  const copyText = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleFile = async (file: File) => {
    const text = await file.text();
    setSvgInput(text);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDownloadMinified = () => {
    if (!minified) return;
    const blob = new Blob([minified], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "optimized.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Row: Input Editor + Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: SVG Input */}
          <div
            className={cn(
              "bg-card border rounded-xl p-4 flex flex-col gap-3 transition-colors",
              isDragging ? "border-primary bg-primary/5" : "border-border"
            )}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-semibold text-sm">SVG Source</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload .svg
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".svg,image/svg+xml"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                    e.target.value = "";
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSvgInput(SAMPLE_SVG)}
                  className="gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Sample
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSvgInput("")}
                  title="Clear"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <textarea
              value={svgInput}
              onChange={(e) => setSvgInput(e.target.value)}
              placeholder="Paste your <svg>...</svg> markup here, or drag & drop an .svg file..."
              spellCheck={false}
              className="w-full h-72 font-mono text-xs bg-muted/40 border border-border rounded-lg p-3 resize-y focus:outline-none focus:ring-2 focus:ring-primary/40"
            />

            {/* Optimizer Checkboxes */}
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-xs">
              {(
                [
                  ["removeComments", "Strip comments"],
                  ["removeMetadata", "Strip metadata"],
                  ["removeEditorAttrs", "Strip editor attrs"],
                  ["collapseWhitespace", "Collapse whitespace"],
                ] as [keyof OptimizeOptions, string][]
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={options[key]}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        [key]: e.target.checked,
                      }))
                    }
                    className="rounded border-border accent-primary"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Right: Preview & Inspector */}
          <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ["checker", "Checker"],
                    ["light", "Light"],
                    ["dark", "Dark"],
                    ["slate", "Slate"],
                  ] as [BgMode, string][]
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    onClick={() => setBgMode(mode)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                      bgMode === mode
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                {[50, 100, 150, 200].map((z) => (
                  <button
                    key={z}
                    onClick={() => setZoom(z)}
                    className={cn(
                      "px-2 py-1 rounded-md text-xs font-mono transition-colors",
                      zoom === z
                        ? "bg-primary/15 text-primary font-semibold"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {z}%
                  </button>
                ))}
              </div>
            </div>

            {/* Preview Canvas */}
            <div
              className={cn(
                "h-72 rounded-lg border border-border overflow-auto flex items-center justify-center p-6",
                bgMode === "light" && "bg-white",
                bgMode === "dark" && "bg-slate-950",
                bgMode === "slate" && "bg-slate-200"
              )}
              style={
                bgMode === "checker"
                  ? {
                      backgroundColor: "#f8fafc",
                      backgroundImage:
                        "linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)",
                      backgroundSize: "20px 20px",
                      backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
                    }
                  : undefined
              }
            >
              {info.valid && dataUris.encoded ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={dataUris.encoded}
                  alt="SVG Preview"
                  style={{
                    transform: `scale(${zoom / 100})`,
                    transformOrigin: "center",
                  }}
                  className="max-w-full max-h-full transition-transform duration-150"
                />
              ) : (
                <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{info.error ?? "Invalid SVG"}</span>
                </div>
              )}
            </div>

            {/* Dimension & Size Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="bg-muted/50 rounded-lg px-3 py-2">
                <div className="text-[11px] text-muted-foreground">viewBox</div>
                <div className="font-mono text-xs font-medium truncate">
                  {info.viewBox ?? "—"}
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg px-3 py-2">
                <div className="text-[11px] text-muted-foreground">
                  Width × Height
                </div>
                <div className="font-mono text-xs font-medium truncate">
                  {info.width || info.height
                    ? `${info.width ?? "auto"} × ${info.height ?? "auto"}`
                    : "auto"}
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg px-3 py-2">
                <div className="text-[11px] text-muted-foreground">Elements</div>
                <div className="font-mono text-xs font-medium">
                  {info.elementCount}
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg px-3 py-2">
                <div className="text-[11px] text-muted-foreground">
                  Minified Size
                </div>
                <div className="font-mono text-xs font-medium">
                  {formatBytes(minifiedBytes)}{" "}
                  {savingsPct > 0 && (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      (-{savingsPct}%)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Output Tabs */}
        {info.valid && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-muted/40 border-b border-border flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setOutputTab("minified")}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    outputTab === "minified"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  Minified SVG
                </button>
                <button
                  onClick={() => setOutputTab("react")}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    outputTab === "react"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  React Component
                </button>
                <button
                  onClick={() => setOutputTab("datauri")}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    outputTab === "datauri"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  Data URI
                </button>
              </div>

              {outputTab === "minified" && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyText("minified", minified)}
                    className="gap-1.5"
                  >
                    {copiedKey === "minified" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedKey === "minified" ? "Copied" : "Copy SVG"}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDownloadMinified}
                    className="gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </Button>
                </div>
              )}

              {outputTab === "react" && (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={componentName}
                    onChange={(e) => setComponentName(e.target.value)}
                    placeholder="ComponentName"
                    className="px-2.5 py-1 text-xs font-mono bg-background border border-border rounded-md w-36 focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => copyText("react", reactCode)}
                    className="gap-1.5"
                  >
                    {copiedKey === "react" ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedKey === "react" ? "Copied" : "Copy JSX"}
                  </Button>
                </div>
              )}
            </div>

            <div className="p-4">
              {outputTab === "minified" && (
                <pre className="font-mono text-xs bg-muted/40 border border-border rounded-lg p-3 overflow-x-auto max-h-56 whitespace-pre-wrap break-all">
                  {minified}
                </pre>
              )}

              {outputTab === "react" && (
                <pre className="font-mono text-xs bg-muted/40 border border-border rounded-lg p-3 overflow-x-auto max-h-64">
                  {reactCode}
                </pre>
              )}

              {outputTab === "datauri" && (
                <div className="space-y-4">
                  {(
                    [
                      ["encoded", "URL-Encoded Data URI", dataUris.encoded],
                      ["base64", "Base64 Data URI", dataUris.base64],
                      ["css", "CSS background-image", dataUris.cssUrl],
                    ] as [string, string, string][]
                  ).map(([key, label, value]) => (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">
                          {label}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyText(key, value)}
                          className="gap-1.5 h-7 text-xs"
                        >
                          {copiedKey === key ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {copiedKey === key ? "Copied" : "Copy"}
                        </Button>
                      </div>
                      <pre className="font-mono text-xs bg-muted/40 border border-border rounded-lg p-2.5 overflow-x-auto max-h-24 whitespace-pre-wrap break-all">
                        {value}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
