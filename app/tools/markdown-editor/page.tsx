"use client";

import React, { useState, useMemo, useRef } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Button } from "@/components/ui/Button";
import { markdownToHtml, wrapStandaloneHtml } from "@/lib/markdown-utils";
import { cn } from "@/lib/utils";
import {
  Bold,
  Italic,
  Heading2,
  Code,
  Link as LinkIcon,
  List,
  Quote,
  Table,
  Upload,
  Download,
  Copy,
  Check,
  Trash2,
  Sparkles,
  Columns2,
  Eye,
  Pencil,
} from "lucide-react";

const tool = tools.find((t) => t.id === "markdown-editor")!;

const SAMPLE_MARKDOWN = `# Welcome to Markdown Viewer & Editor

Write **GitHub-Flavored Markdown** on the left and see the live preview on the right.

## Features
- **Live Preview** with split, editor-only, or reader-only modes
- **100% Client-Side** — drag & drop any \`.md\` file
- **Export Options** — copy raw HTML or download a standalone \`.html\` / \`.md\` file

### Task List
- [x] Headings, bold, *italic*, ~~strikethrough~~
- [x] Fenced code blocks & inline \`code\`
- [ ] Export your finished document

### Code Example
\`\`\`typescript
export function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
\`\`\`

### Table
| Feature | Shortcut / Syntax | Status |
| --- | --- | --- |
| Bold | \`**text**\` | Supported |
| Link | \`[title](https://example.com)\` | Supported |
| Quote | \`> quote\` | Supported |

> Tip: Use the toolbar above to insert formatting at your cursor.
`;

type ViewMode = "split" | "editor" | "preview";

export default function MarkdownEditorPage() {
  const [markdown, setMarkdown] = useState<string>(SAMPLE_MARKDOWN);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [copiedKey, setCopiedKey] = useState<"md" | "html" | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const htmlOutput = useMemo(() => markdownToHtml(markdown), [markdown]);

  const stats = useMemo(() => {
    const trimmed = markdown.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = markdown.length;
    const lines = markdown ? markdown.split("\n").length : 0;
    const readMins = Math.max(1, Math.ceil(words / 200));
    return { words, chars, lines, readMins };
  }, [markdown]);

  const insertSnippet = (before: string, after = "", placeholder = "") => {
    const el = textareaRef.current;
    if (!el) {
      setMarkdown((prev) => `${prev}${before}${placeholder}${after}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = markdown.slice(start, end) || placeholder;
    const next =
      markdown.slice(0, start) + before + selected + after + markdown.slice(end);
    setMarkdown(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const handleCopy = (type: "md" | "html") => {
    const content = type === "md" ? markdown : htmlOutput;
    navigator.clipboard.writeText(content);
    setCopiedKey(type);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleDownload = (ext: "md" | "html") => {
    const content =
      ext === "md" ? markdown : wrapStandaloneHtml(htmlOutput, "Markdown Export");
    const mime = ext === "md" ? "text/markdown" : "text/html";
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `document.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = async (file: File) => {
    const text = await file.text();
    setMarkdown(text);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Top Action Bar */}
        <div className="bg-card border border-border rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg">
            {(
              [
                ["split", "Split", Columns2],
                ["editor", "Editor", Pencil],
                ["preview", "Preview", Eye],
              ] as [ViewMode, string, React.ComponentType<{ className?: string }>][]
            ).map(([mode, label, Icon]) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                  viewMode === mode
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Formatting Toolbar (shown when editor is visible) */}
          {viewMode !== "preview" && (
            <div className="flex items-center gap-1 flex-wrap">
              <button
                type="button"
                onClick={() => insertSnippet("**", "**", "bold text")}
                title="Bold"
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("*", "*", "italic text")}
                title="Italic"
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("## ", "", "Heading")}
                title="Heading"
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("`", "`", "code")}
                title="Inline Code"
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <Code className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("[", "](https://example.com)", "link text")}
                title="Link"
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <LinkIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("- ", "", "List item")}
                title="Bullet List"
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("> ", "", "Quote")}
                title="Blockquote"
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <Quote className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  insertSnippet(
                    "\n| Column 1 | Column 2 |\n| --- | --- |\n| Cell 1 | Cell 2 |\n"
                  )
                }
                title="Insert Table"
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <Table className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* File & Export Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              Open .md
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt,text/markdown,text/plain"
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
              onClick={() => handleCopy("html")}
              className="gap-1.5"
            >
              {copiedKey === "html" ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedKey === "html" ? "Copied HTML" : "Copy HTML"}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleDownload("html")}
              className="gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export HTML
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDownload("md")}
              title="Download .md"
            >
              .md
            </Button>
          </div>
        </div>

        {/* Main Editor & Preview Panes */}
        <div
          className={cn(
            "grid gap-4",
            viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          )}
        >
          {/* Editor Pane */}
          {viewMode !== "preview" && (
            <div
              className={cn(
                "bg-card border rounded-xl flex flex-col overflow-hidden h-[66vh] min-h-[440px] transition-colors",
                isDragging ? "border-primary bg-primary/5" : "border-border"
              )}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="px-4 py-2 bg-muted/40 border-b border-border flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Markdown</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy("md")}
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    {copiedKey === "md" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarkdown(SAMPLE_MARKDOWN)}
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Sample
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarkdown("")}
                    className="inline-flex items-center gap-1 hover:text-destructive transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                </div>
              </div>

              <textarea
                ref={textareaRef}
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                placeholder="Type or paste Markdown here, or drop a .md file..."
                spellCheck={false}
                className="flex-1 w-full p-4 font-mono text-sm bg-transparent resize-none focus:outline-none leading-relaxed"
              />
            </div>
          )}

          {/* Preview Pane */}
          {viewMode !== "editor" && (
            <div className="bg-card border border-border rounded-xl flex flex-col overflow-hidden h-[66vh] min-h-[440px]">
              <div className="px-4 py-2 bg-muted/40 border-b border-border flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Preview</span>
                <span>
                  {stats.words} words · {stats.chars} chars · ~{stats.readMins} min read
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {markdown.trim() ? (
                  <article
                    className={cn(
                      "max-w-none text-sm leading-relaxed text-foreground",
                      "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:border-b [&_h1]:border-border [&_h1]:pb-2 [&_h1]:mt-2 [&_h1]:mb-4",
                      "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-6 [&_h2]:mb-3",
                      "[&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2",
                      "[&_h4]:text-sm [&_h4]:font-semibold [&_h4]:mt-4 [&_h4]:mb-2",
                      "[&_p]:my-3",
                      "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2",
                      "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ul]:space-y-1",
                      "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3 [&_ol]:space-y-1",
                      "[&_li.task-item]:list-none [&_li.task-item]:-ml-5 [&_li.task-item]:flex [&_li.task-item]:items-center [&_li.task-item]:gap-2",
                      "[&_code]:font-mono [&_code]:text-xs [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded",
                      "[&_pre]:bg-slate-950 [&_pre]:text-slate-100 [&_pre]:p-4 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_pre]:my-4",
                      "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-xs",
                      "[&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:py-1 [&_blockquote]:my-4 [&_blockquote]:bg-muted/40 [&_blockquote]:text-muted-foreground [&_blockquote]:rounded-r-lg",
                      "[&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_table]:text-xs sm:[&_table]:text-sm",
                      "[&_th]:border [&_th]:border-border [&_th]:bg-muted/60 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold",
                      "[&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2",
                      "[&_hr]:border-border [&_hr]:my-6",
                      "[&_img]:max-w-full [&_img]:rounded-lg [&_img]:my-3"
                    )}
                    dangerouslySetInnerHTML={{ __html: htmlOutput }}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    Nothing to preview yet. Start typing Markdown on the left.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
