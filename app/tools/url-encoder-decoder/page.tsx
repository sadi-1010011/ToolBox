"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, Trash2, CheckCircle2, ArrowRightLeft } from "lucide-react";

const tool = tools.find((t) => t.id === "url-encoder-decoder")!;

export default function URLEncoderPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processText = (text: string, currentMode: "encode" | "decode") => {
    try {
      if (!text.trim()) {
        setOutput("");
        setError(null);
        return;
      }
      if (currentMode === "encode") {
        setOutput(encodeURIComponent(text));
      } else {
        setOutput(decodeURIComponent(text));
      }
      setError(null);
    } catch {
      setError("Failed to decode. Invalid URI component.");
      setOutput("");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    processText(val, mode);
  };

  const toggleMode = () => {
    const newMode = mode === "encode" ? "decode" : "encode";
    setMode(newMode);
    
    // Swap input and output for convenience if there's no error
    if (!error && output) {
      setInput(output);
      processText(output, newMode);
    } else {
      processText(input, newMode);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            <h3 className="font-medium text-sm">
              Input {mode === "encode" ? "(Text to Encode)" : "(URL to Decode)"}
            </h3>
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
            onChange={handleInputChange}
            className="flex-1 w-full p-4 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed"
            placeholder={mode === "encode" ? "Enter text to encode..." : "Enter URL to decode..."}
            spellCheck="false"
          />
        </div>

        {/* Action button in the middle for large screens */}
        <div className="lg:hidden flex justify-center -my-3 z-10 relative">
          <button
            onClick={toggleMode}
            className="bg-primary text-primary-foreground p-2 rounded-full shadow-md hover:bg-primary/90 transition-transform active:scale-95"
            title="Swap encode/decode"
          >
            <ArrowRightLeft className="w-5 h-5 rotate-90" />
          </button>
        </div>

        {/* Output */}
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm relative">
          <div className="hidden lg:flex absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <button
              onClick={toggleMode}
              className="bg-primary text-primary-foreground p-2 rounded-full shadow-md hover:bg-primary/90 transition-transform hover:scale-105 active:scale-95"
              title="Swap encode/decode"
            >
              <ArrowRightLeft className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm">
              Result {mode === "encode" ? "(Encoded URL)" : "(Decoded Text)"}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                disabled={!output}
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-background rounded transition-colors disabled:opacity-50"
                title="Copy"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
          
          <div className="flex-1 relative overflow-auto p-4 bg-card">
            {error ? (
              <div className="text-destructive text-sm font-mono">{error}</div>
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
