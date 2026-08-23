"use client";

import { useState, useRef } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { UploadCloud, FileKey, Trash2, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const tool = tools.find((t) => t.id === "file-hash")!;

type HashAlgorithm = "SHA-256" | "SHA-384" | "SHA-512";

export default function FileHashPage() {
  const [file, setFile] = useState<File | null>(null);
  const [hashes, setHashes] = useState<Record<HashAlgorithm, string | null>>({
    "SHA-256": null,
    "SHA-384": null,
    "SHA-512": null,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedHash, setCopiedHash] = useState<HashAlgorithm | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsProcessing(true);
    
    // Clear previous hashes
    setHashes({
      "SHA-256": null,
      "SHA-384": null,
      "SHA-512": null,
    });

    try {
      // Read the file as an ArrayBuffer
      const arrayBuffer = await selectedFile.arrayBuffer();

      // Calculate hashes concurrently
      const algos: HashAlgorithm[] = ["SHA-256", "SHA-384", "SHA-512"];
      
      const newHashes: Record<HashAlgorithm, string | null> = { ...hashes };

      await Promise.all(
        algos.map(async (algo) => {
          const hashBuffer = await crypto.subtle.digest(algo, arrayBuffer);
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          const hashHex = hashArray
            .map((b) => b.toString(16).padStart(2, "0"))
            .join("");
          newHashes[algo] = hashHex;
        })
      );

      setHashes(newHashes);
    } catch (error) {
      console.error("Error hashing file:", error);
      alert("Failed to read and hash the file. It might be too large for memory.");
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = (algo: HashAlgorithm, hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(algo);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleClear = () => {
    setFile(null);
    setHashes({
      "SHA-256": null,
      "SHA-384": null,
      "SHA-512": null,
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        {!file ? (
          <div 
            className="bg-card border-2 border-dashed border-border rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-muted/50 transition-colors shadow-sm min-h-100"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Upload a File</h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              Select any file to calculate its cryptographic hashes. The file never leaves your device.
            </p>
            <button className="px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg text-sm transition-colors shadow-sm">
              Select File
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-card border border-border p-4 rounded-xl shadow-sm">
              <div className="flex items-center gap-4 overflow-hidden">
                <div className="p-3 bg-muted rounded-lg shrink-0">
                  <FileKey className="w-6 h-6 text-foreground" />
                </div>
                <div className="overflow-hidden">
                  <h3 className="font-semibold truncate" title={file.name}>
                    {file.name}
                  </h3>
                  <p className="text-sm text-muted-foreground font-mono">
                    {formatSize(file.size)} • {file.type || "Unknown type"}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClear}
                className="p-2 ml-4 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors flex items-center gap-2"
                title="Clear"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {(Object.keys(hashes) as HashAlgorithm[]).map((algo) => (
                <div key={algo} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                  <div className="px-4 py-3 bg-muted border-b border-border flex justify-between items-center">
                    <h4 className="font-medium text-sm text-foreground">{algo}</h4>
                    {hashes[algo] && !isProcessing && (
                      <button
                        onClick={() => copyToClipboard(algo, hashes[algo]!)}
                        className={cn(
                          "px-3 py-1.5 rounded text-xs font-medium transition-colors flex items-center gap-1.5",
                          copiedHash === algo
                            ? "bg-green-500/10 text-green-600 dark:text-green-400"
                            : "bg-background hover:bg-primary/10 hover:text-primary text-muted-foreground"
                        )}
                      >
                        {copiedHash === algo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedHash === algo ? "Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                  <div className="p-4 bg-card font-mono text-sm break-all relative min-h-20 flex items-center">
                    {isProcessing ? (
                      <span className="text-muted-foreground animate-pulse flex items-center gap-2">
                        Calculating...
                      </span>
                    ) : hashes[algo] ? (
                      <span className="text-foreground">{hashes[algo]}</span>
                    ) : (
                      <span className="text-muted-foreground italic">Failed to calculate</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
