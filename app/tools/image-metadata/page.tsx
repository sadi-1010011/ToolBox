"use client";

import React, { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { DropZone } from "@/components/ui/DropZone";
import { Button } from "@/components/ui/Button";
import {
  parseImageMetadata,
  stripJpegMetadataLossless,
  stripImageMetadataViaCanvas,
  ParsedMetadata,
  MetadataEntry,
} from "@/lib/exif-utils";
import {
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Camera,
  SlidersHorizontal,
  Calendar,
  Image as ImageIcon,
  Info,
  Download,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const tool = tools.find((t) => t.id === "image-metadata")!;

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

const GROUP_META: Record<
  MetadataEntry["group"],
  { icon: React.ReactNode; order: number }
> = {
  GPS: { icon: <MapPin className="w-4 h-4 text-red-500" />, order: 1 },
  Camera: { icon: <Camera className="w-4 h-4 text-primary" />, order: 2 },
  Capture: { icon: <SlidersHorizontal className="w-4 h-4 text-primary" />, order: 3 },
  Dates: { icon: <Calendar className="w-4 h-4 text-primary" />, order: 4 },
  Image: { icon: <ImageIcon className="w-4 h-4 text-primary" />, order: 5 },
  Other: { icon: <Info className="w-4 h-4 text-muted-foreground" />, order: 6 },
};

export default function ImageMetadataPage() {
  const [file, setFile] = useState<File | null>(null);
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [metadata, setMetadata] = useState<ParsedMetadata | null>(null);
  const [strippedInfo, setStrippedInfo] = useState<{
    url: string;
    size: number;
    filename: string;
    remainingTags: number;
    method: string;
  } | null>(null);
  const [isStripping, setIsStripping] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (strippedInfo?.url) URL.revokeObjectURL(strippedInfo.url);
    };
  }, [previewUrl, strippedInfo]);

  const handleFile = async (selected: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (strippedInfo?.url) URL.revokeObjectURL(strippedInfo.url);

    setFile(selected);
    setStrippedInfo(null);
    setDimensions(null);

    const url = URL.createObjectURL(selected);
    setPreviewUrl(url);

    const arrayBuf = await selected.arrayBuffer();
    setBuffer(arrayBuf);
    const parsed = parseImageMetadata(arrayBuf);
    setMetadata(parsed);
  };

  const handleStripAndDownload = async () => {
    if (!file || !buffer || !metadata) return;
    setIsStripping(true);

    try {
      let cleanBlob: Blob;
      let method: string;

      if (metadata.format === "JPEG") {
        cleanBlob = stripJpegMetadataLossless(buffer);
        method = "Lossless JPEG segment removal";
      } else {
        cleanBlob = await stripImageMetadataViaCanvas(file);
        method = "Canvas pixel re-encode";
      }

      const cleanBuf = await cleanBlob.arrayBuffer();
      const verified = parseImageMetadata(cleanBuf);

      const dotIdx = file.name.lastIndexOf(".");
      const base = dotIdx > 0 ? file.name.slice(0, dotIdx) : file.name;
      const ext =
        metadata.format === "JPEG"
          ? "jpg"
          : file.type === "image/webp"
          ? "webp"
          : "png";
      const outName = `${base}-clean.${ext}`;

      if (strippedInfo?.url) URL.revokeObjectURL(strippedInfo.url);
      const cleanUrl = URL.createObjectURL(cleanBlob);

      setStrippedInfo({
        url: cleanUrl,
        size: cleanBlob.size,
        filename: outName,
        remainingTags: verified.entries.length,
        method,
      });

      const a = document.createElement("a");
      a.href = cleanUrl;
      a.download = outName;
      a.click();
    } catch (err) {
      console.error("Failed to strip metadata:", err);
      alert("Could not strip metadata from this image.");
    } finally {
      setIsStripping(false);
    }
  };

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (strippedInfo?.url) URL.revokeObjectURL(strippedInfo.url);
    setFile(null);
    setBuffer(null);
    setPreviewUrl(null);
    setDimensions(null);
    setMetadata(null);
    setStrippedInfo(null);
  };

  const handleCopyJson = () => {
    if (!metadata) return;
    const payload = {
      format: metadata.format,
      gps: metadata.gps,
      tags: metadata.entries,
    };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const groupedEntries = React.useMemo(() => {
    if (!metadata) return [];
    const groups = new Map<MetadataEntry["group"], MetadataEntry[]>();
    for (const entry of metadata.entries) {
      const list = groups.get(entry.group) ?? [];
      list.push(entry);
      groups.set(entry.group, list);
    }
    return Array.from(groups.entries()).sort(
      (a, b) => GROUP_META[a[0]].order - GROUP_META[b[0]].order
    );
  }, [metadata]);

  const hasPrivacyRisk = Boolean(
    metadata && (metadata.gps || metadata.entries.length > 0 || metadata.hasXmpOrIptc)
  );

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-5xl mx-auto space-y-6">
        {!file ? (
          <DropZone
            onFileDrop={handleFile}
            accept="image/jpeg,image/png,image/webp,image/*"
            label="Upload a Photo or Image"
            description="Inspect hidden EXIF camera, timestamp, and GPS data, and download a privacy-safe copy. Processing happens 100% in your browser."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Preview & Stripper */}
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-xl p-4 space-y-4">
                <div className="aspect-video w-full rounded-lg bg-muted overflow-hidden flex items-center justify-center">
                  {previewUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt={file.name}
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        setDimensions({ w: img.naturalWidth, h: img.naturalHeight });
                      }}
                      className="max-h-full max-w-full object-contain"
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <p className="font-medium text-sm truncate" title={file.name}>
                    {file.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="px-2 py-0.5 rounded bg-muted font-medium text-foreground">
                      {metadata?.format ?? "Image"}
                    </span>
                    <span>{formatBytes(file.size)}</span>
                    {dimensions && (
                      <span>
                        {dimensions.w} × {dimensions.h} px
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-border space-y-2">
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full gap-2"
                    onClick={handleStripAndDownload}
                    disabled={isStripping}
                  >
                    <Download className="w-4 h-4" />
                    {isStripping
                      ? "Stripping Metadata..."
                      : "Strip Metadata & Download"}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    onClick={handleClear}
                  >
                    <Trash2 className="w-4 h-4" />
                    Choose Another Image
                  </Button>
                </div>
              </div>

              {strippedInfo && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400">
                    <Sparkles className="w-4 h-4" />
                    Clean Copy Ready
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Method: {strippedInfo.method}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    New size: {formatBytes(strippedInfo.size)} · Remaining EXIF
                    tags:{" "}
                    <span className="font-semibold text-foreground">
                      {strippedInfo.remainingTags}
                    </span>
                  </p>
                  <a
                    href={strippedInfo.url}
                    download={strippedInfo.filename}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline pt-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download {strippedInfo.filename} again
                  </a>
                </div>
              )}
            </div>

            {/* Right Column: Metadata Inspector */}
            <div className="lg:col-span-2 space-y-4">
              {/* Privacy Status Banner */}
              <div
                className={cn(
                  "rounded-xl border p-4 flex items-start justify-between gap-4",
                  metadata?.gps
                    ? "bg-red-500/10 border-red-500/30"
                    : hasPrivacyRisk
                    ? "bg-amber-500/10 border-amber-500/30"
                    : "bg-emerald-500/10 border-emerald-500/30"
                )}
              >
                <div className="flex items-start gap-3">
                  {metadata?.gps ? (
                    <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  ) : hasPrivacyRisk ? (
                    <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <h3 className="font-semibold text-sm">
                      {metadata?.gps
                        ? "Location (GPS) & EXIF Metadata Detected"
                        : hasPrivacyRisk
                        ? `${metadata?.entries.length ?? 0} Metadata Tags Found`
                        : "No EXIF / GPS Metadata Detected"}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {metadata?.gps
                        ? "This photo contains embedded GPS coordinates that can reveal where it was taken."
                        : hasPrivacyRisk
                        ? "This image contains embedded camera, software, or timestamp details."
                        : "This image appears clean of standard EXIF, GPS, and text metadata."}
                    </p>
                    {metadata?.gps && (
                      <a
                        href={`https://www.google.com/maps?q=${metadata.gps.latitude},${metadata.gps.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 hover:underline pt-1"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        View location on Google Maps ({metadata.gps.latitude},{" "}
                        {metadata.gps.longitude})
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                {metadata && metadata.entries.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyJson}
                    className="gap-1.5 shrink-0"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy JSON
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Grouped Tags */}
              {groupedEntries.length > 0 ? (
                <div className="space-y-4">
                  {groupedEntries.map(([group, entries]) => (
                    <div
                      key={group}
                      className="bg-card border border-border rounded-xl overflow-hidden"
                    >
                      <div className="px-4 py-2.5 bg-muted/50 border-b border-border flex items-center gap-2">
                        {GROUP_META[group].icon}
                        <h4 className="font-semibold text-sm">{group}</h4>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {entries.length}
                        </span>
                      </div>
                      <div className="divide-y divide-border">
                        {entries.map((entry, idx) => (
                          <div
                            key={`${entry.tag}-${idx}`}
                            className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
                          >
                            <span className="text-muted-foreground">
                              {entry.tag}
                            </span>
                            <span className="font-mono text-xs sm:text-sm text-right break-all">
                              {entry.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-card border border-border rounded-xl p-8 text-center text-sm text-muted-foreground">
                  No embedded EXIF or text metadata tags were found in this file.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
