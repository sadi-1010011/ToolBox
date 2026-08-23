"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, Trash2, CheckCircle2 } from "lucide-react";

const tool = tools.find((t) => t.id === "text-hash-generator")!;

export default function HashCalculatorPage() {
  const [input, setInput] = useState("");
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // We can't use crypto.subtle sync in render, so we'd normally need async state,
  // but for MD5 and simple sync we'd need a library. 
  // Let's implement an async hash calculator using Web Crypto API.
  const [hashes, setHashes] = useState<Record<string, string>>({
    "SHA-1": "",
    "SHA-256": "",
    "SHA-384": "",
    "SHA-512": "",
  });

  const calculateHashes = async (text: string) => {
    if (!text) {
      setHashes({
        "SHA-1": "",
        "SHA-256": "",
        "SHA-384": "",
        "SHA-512": "",
      });
      return;
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(text);

    const hashAlgorithms = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];
    const results: Record<string, string> = {};

    for (const alg of hashAlgorithms) {
      try {
        const hashBuffer = await crypto.subtle.digest(alg, data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
        results[alg] = hashHex;
      } catch {
        results[alg] = "Error calculating hash";
      }
    }
    
    setHashes(results);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    calculateHashes(val);
  };

  const handleCopy = async (hash: string, alg: string) => {
    if (!hash) return;
    await navigator.clipboard.writeText(hash);
    setCopiedHash(alg);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleClear = () => {
    setInput("");
    calculateHashes("");
  };

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-250px)] min-h-125">
        {/* Input */}
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm">Input Text</h3>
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
            placeholder="Enter text to hash..."
            spellCheck="false"
          />
        </div>

        {/* Output */}
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
            <h3 className="font-medium text-sm">Hashes (Browser WebCrypto API)</h3>
          </div>
          
          <div className="flex-1 overflow-auto p-4 bg-card divide-y divide-border">
            {Object.entries(hashes).map(([alg, hash]) => (
              <div key={alg} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm text-foreground">{alg}</h4>
                  <button
                    onClick={() => handleCopy(hash, alg)}
                    disabled={!hash}
                    className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors disabled:opacity-50"
                  >
                    {copiedHash === alg ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedHash === alg ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="bg-muted/50 border border-border rounded-lg p-3">
                  <pre className="font-mono text-sm break-all whitespace-pre-wrap text-muted-foreground min-h-5">
                    {hash || <span className="opacity-50">Hash will appear here...</span>}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
