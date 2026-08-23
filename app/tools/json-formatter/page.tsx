"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, Download, Trash2, CheckCircle2, AlertCircle } from "lucide-react";

const tool = tools.find((t) => t.id === "json-formatter")!;

export default function JSONFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const formatJSON = (spaces: number = 2) => {
    try {
      if (!input.trim()) {
        setOutput("");
        setError(null);
        return;
      }
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, spaces));
      setError(null);
    } catch (e) {
      setError((e as Error).message || "Invalid JSON");
      setOutput("");
    }
  };

  const minifyJSON = () => {
    formatJSON(0);
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "formatted.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setInput("");
    setOutput("");
    setError(null);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-250px)] min-h-125">
        {/* Input */}
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm">Input</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleClear}
                className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                title="Clear"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 w-full p-4 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed"
            placeholder="Paste JSON here..."
            spellCheck="false"
          />
          
          <div className="p-4 bg-muted border-t border-border flex items-center gap-3">
            <button
              onClick={() => formatJSON(2)}
              className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 font-medium rounded-lg text-sm transition-colors flex-1 sm:flex-none"
            >
              Format
            </button>
            <button
              onClick={minifyJSON}
              className="px-4 py-2 bg-background border border-border hover:bg-muted text-foreground font-medium rounded-lg text-sm transition-colors flex-1 sm:flex-none"
            >
              Minify
            </button>
          </div>
        </div>

        {/* Output */}
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm">Result</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                disabled={!output}
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-background rounded transition-colors disabled:opacity-50"
                title="Copy"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                onClick={handleDownload}
                disabled={!output}
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-background rounded transition-colors disabled:opacity-50"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 relative overflow-auto p-4 bg-card">
            {error ? (
              <div className="flex items-start gap-3 p-4 bg-destructive/10 text-destructive rounded-lg border border-destructive/20 text-sm font-mono">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="break-all whitespace-pre-wrap">{error}</div>
              </div>
            ) : (
              <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-all">
                {output}
              </pre>
            )}
            
            {!output && !error && (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm italic">
                Output will appear here
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
