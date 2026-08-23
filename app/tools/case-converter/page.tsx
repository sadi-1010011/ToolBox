"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, Trash2, CheckCircle2 } from "lucide-react";

const tool = tools.find((t) => t.id === "case-converter")!;

type CaseType = 
  | "uppercase" 
  | "lowercase" 
  | "titlecase" 
  | "sentencecase" 
  | "camelcase" 
  | "pascalcase" 
  | "snakecase" 
  | "kebabcase";

export default function CaseConverterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeCase, setActiveCase] = useState<CaseType | null>(null);

  const convertCase = (text: string, type: CaseType) => {
    setActiveCase(type);
    if (!text.trim()) {
      setOutput("");
      return;
    }

    let result = text;

    switch (type) {
      case "uppercase":
        result = text.toUpperCase();
        break;
      case "lowercase":
        result = text.toLowerCase();
        break;
      case "titlecase":
        result = text.toLowerCase().replace(/(?:^|\s|-|_)\w/g, (match) => match.toUpperCase());
        break;
      case "sentencecase":
        result = text.toLowerCase().replace(/(^\s*\w|[.?!]\s*\w)/g, (match) => match.toUpperCase());
        break;
      case "camelcase":
        result = text
          .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
            return index === 0 ? word.toLowerCase() : word.toUpperCase();
          })
          .replace(/\s+|-|_/g, "");
        break;
      case "pascalcase":
        result = text
          .replace(/\w+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .replace(/\s+|-|_/g, "");
        break;
      case "snakecase":
        result = text
          .replace(/\W+/g, " ")
          .split(/ |\B(?=[A-Z])/)
          .map((word) => word.toLowerCase())
          .join("_");
        break;
      case "kebabcase":
        result = text
          .replace(/\W+/g, " ")
          .split(/ |\B(?=[A-Z])/)
          .map((word) => word.toLowerCase())
          .join("-");
        break;
    }

    setOutput(result);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    if (activeCase) {
      convertCase(val, activeCase);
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
    setActiveCase(null);
  };

  const caseButtons: { id: CaseType; label: string }[] = [
    { id: "sentencecase", label: "Sentence case" },
    { id: "lowercase", label: "lowercase" },
    { id: "uppercase", label: "UPPERCASE" },
    { id: "titlecase", label: "Title Case" },
    { id: "camelcase", label: "camelCase" },
    { id: "pascalcase", label: "PascalCase" },
    { id: "snakecase", label: "snake_case" },
    { id: "kebabcase", label: "kebab-case" },
  ];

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
            className="flex-1 w-full p-4 bg-transparent border-none outline-none resize-none text-base leading-relaxed"
            placeholder="Type or paste your text here..."
            spellCheck="false"
          />
          
          <div className="p-4 bg-muted border-t border-border grid grid-cols-2 sm:grid-cols-4 gap-2">
            {caseButtons.map((btn) => (
              <button
                key={btn.id}
                onClick={() => convertCase(input, btn.id)}
                className={`px-3 py-2 font-medium rounded-lg text-sm transition-colors border ${
                  activeCase === btn.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground border-border hover:bg-muted"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Output */}
        <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm relative">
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
            </div>
          </div>
          
          <div className="flex-1 relative overflow-auto p-4 bg-card">
            <pre className="font-sans text-base leading-relaxed whitespace-pre-wrap wrap-break-word">
              {output}
            </pre>
            
            {!output && (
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
