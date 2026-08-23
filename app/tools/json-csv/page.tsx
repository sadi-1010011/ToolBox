"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Trash2, Copy, Download, ArrowRightLeft } from "lucide-react";
import Papa from "papaparse";

const tool = tools.find((t) => t.id === "json-csv")!;

type Mode = "json-to-csv" | "csv-to-json";

export default function JsonCsvPage() {
  const [mode, setMode] = useState<Mode>("json-to-csv");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const convert = (currentMode: Mode, currentInput: string) => {
    if (!currentInput.trim()) {
      setOutput("");
      setError(null);
      return;
    }

    try {
      if (currentMode === "json-to-csv") {
        // Parse JSON
        const parsed = JSON.parse(currentInput);
        
        // Ensure it's an array for Papa Parse
        const data = Array.isArray(parsed) ? parsed : [parsed];
        
        const csv = Papa.unparse(data);
        setOutput(csv);
        setError(null);
      } else {
        // Parse CSV
        const parsed = Papa.parse(currentInput, {
          header: true,
          skipEmptyLines: true,
        });
        
        if (parsed.errors.length > 0) {
          throw new Error(parsed.errors[0].message);
        }
        
        const json = JSON.stringify(parsed.data, null, 2);
        setOutput(json);
        setError(null);
      }
    } catch (err: unknown) {
      setOutput("");
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Invalid input format.");
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    convert(mode, val);
  };

  const toggleMode = () => {
    const newMode = mode === "json-to-csv" ? "csv-to-json" : "json-to-csv";
    setMode(newMode);
    setInput(output);
    convert(newMode, output);
  };

  const handleClear = () => {
    setInput("");
    setOutput("");
    setError(null);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: mode === "json-to-csv" ? "text/csv" : "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = mode === "json-to-csv" ? "data.csv" : "data.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="flex flex-col gap-6 h-[calc(100vh-250px)] min-h-125">
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={toggleMode}
            className="px-6 py-2 bg-primary text-primary-foreground font-medium rounded-lg text-sm transition-colors shadow-sm flex items-center gap-2"
          >
            {mode === "json-to-csv" ? "JSON → CSV" : "CSV → JSON"}
            <ArrowRightLeft className="w-4 h-4 ml-2" />
          </button>
          
          <button
            onClick={handleClear}
            className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-lg text-sm transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </div>

        {/* Input/Output Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 max-h-[85%]">
          
          {/* Input Panel */}
          <div className="flex flex-col bg-card border border-border rounded-xl overflow-hidden shadow-sm h-full">
            <div className="px-4 py-3 bg-muted/50 border-b border-border flex items-center justify-between">
              <h3 className="font-medium text-sm">
                Input ({mode === "json-to-csv" ? "JSON" : "CSV"})
              </h3>
            </div>
            <textarea
              value={input}
              onChange={handleInputChange}
              className="flex-1 p-4 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed whitespace-pre wrap-break-word"
              placeholder={mode === "json-to-csv" ? '[\n  {\n    "name": "ToolBox",\n    "awesome": true\n  }\n]' : 'name,awesome\nToolBox,true'}
              spellCheck="false"
            />
          </div>

          {/* Output Panel */}
          <div className="flex flex-col bg-card border border-border rounded-xl overflow-hidden shadow-sm h-full relative">
            <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
              <h3 className="font-medium text-sm">
                Output ({mode === "json-to-csv" ? "CSV" : "JSON"})
              </h3>
              
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  disabled={!output || !!error}
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-background rounded transition-colors disabled:opacity-50"
                  title="Copy to clipboard"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={handleDownload}
                  disabled={!output || !!error}
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-background rounded transition-colors disabled:opacity-50"
                  title="Download file"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 relative overflow-auto p-4 bg-card">
              {error ? (
                <div className="text-destructive font-mono text-sm bg-destructive/10 p-4 rounded-lg wrap-break-word whitespace-pre-wrap">
                  {error}
                </div>
              ) : (
                <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-foreground">
                  {output}
                </pre>
              )}
            </div>
          </div>
        </div>
        
      </div>
    </ToolLayout>
  );
}
