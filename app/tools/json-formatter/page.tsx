"use client";

import { useMemo, useState } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, Download, Trash2, CheckCircle2, AlertCircle } from "lucide-react";

const tool = tools.find((t) => t.id === "json-formatter")!;

type TokenType =
  | "key"
  | "string"
  | "number"
  | "boolean"
  | "null"
  | "bracket"
  | "punctuation"
  | "whitespace";

interface JsonToken {
  type: TokenType;
  value: string;
  depth?: number;
}

const BRACKET_COLORS = [
  "text-[#b8860b] dark:text-[#ffd700]",
  "text-[#af00db] dark:text-[#da70d6]",
  "text-[#0451a5] dark:text-[#179fff]",
];

const TOKEN_CLASSES: Record<Exclude<TokenType, "bracket" | "whitespace">, string> = {
  key: "text-[#0451a5] dark:text-[#9cdcfe]",
  string: "text-[#a31515] dark:text-[#ce9178]",
  number: "text-[#098658] dark:text-[#b5cea8]",
  boolean: "text-[#0000ff] dark:text-[#569cd6]",
  null: "text-[#0000ff] dark:text-[#569cd6]",
  punctuation: "text-muted-foreground",
};

function tokenizeJSON(json: string): JsonToken[] {
  const tokens: JsonToken[] = [];
  let i = 0;
  let depth = 0;
  const len = json.length;

  while (i < len) {
    const ch = json[i];

    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      let j = i + 1;
      while (j < len && (json[j] === " " || json[j] === "\t" || json[j] === "\n" || json[j] === "\r")) {
        j++;
      }
      tokens.push({ type: "whitespace", value: json.slice(i, j) });
      i = j;
      continue;
    }

    if (ch === '"') {
      let j = i + 1;
      while (j < len) {
        if (json[j] === "\\") {
          j += 2;
        } else if (json[j] === '"') {
          j++;
          break;
        } else {
          j++;
        }
      }
      let k = j;
      while (k < len && (json[k] === " " || json[k] === "\t" || json[k] === "\n" || json[k] === "\r")) {
        k++;
      }
      const isKey = json[k] === ":";
      tokens.push({ type: isKey ? "key" : "string", value: json.slice(i, j) });
      i = j;
      continue;
    }

    if (ch === "{" || ch === "[") {
      tokens.push({ type: "bracket", value: ch, depth });
      depth++;
      i++;
      continue;
    }

    if (ch === "}" || ch === "]") {
      depth = Math.max(0, depth - 1);
      tokens.push({ type: "bracket", value: ch, depth });
      i++;
      continue;
    }

    if (ch === ":" || ch === ",") {
      tokens.push({ type: "punctuation", value: ch });
      i++;
      continue;
    }

    if (ch === "-" || (ch >= "0" && ch <= "9")) {
      const match = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(json.slice(i));
      if (match) {
        tokens.push({ type: "number", value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    if (json.startsWith("true", i)) {
      tokens.push({ type: "boolean", value: "true" });
      i += 4;
      continue;
    }

    if (json.startsWith("false", i)) {
      tokens.push({ type: "boolean", value: "false" });
      i += 5;
      continue;
    }

    if (json.startsWith("null", i)) {
      tokens.push({ type: "null", value: "null" });
      i += 4;
      continue;
    }

    tokens.push({ type: "punctuation", value: ch });
    i++;
  }

  return tokens;
}

export default function JSONFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const tokens = useMemo(() => (output ? tokenizeJSON(output) : []), [output]);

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
                {tokens.map((token, idx) => {
                  if (token.type === "whitespace") {
                    return token.value;
                  }
                  const className =
                    token.type === "bracket"
                      ? BRACKET_COLORS[(token.depth ?? 0) % BRACKET_COLORS.length]
                      : TOKEN_CLASSES[token.type];
                  return (
                    <span key={idx} className={className}>
                      {token.value}
                    </span>
                  );
                })}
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
