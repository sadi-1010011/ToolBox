"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { DropZone } from "@/components/ui/DropZone";
import { Button } from "@/components/ui/Button";
import {
  parseWhatsAppChat,
  ParsedChat,
  ParsedMessage,
  MediaType,
} from "@/lib/whatsapp-parser";
import { cn } from "@/lib/utils";
import {
  Search,
  X,
  Upload,
  CheckCheck,
  Lock,
  Image as ImageIcon,
  Video,
  Mic,
  FileText,
  Sticker,
  Film,
  Ban,
  PhoneMissed,
  Phone,
  ArrowDown,
  ArrowUp,
  ChevronUp,
  ChevronDown,
  User,
  MessageSquareText,
} from "lucide-react";

const tool = tools.find((t) => t.id === "whatsapp-chat-reader")!;

const SENDER_COLORS = [
  "text-[#06cf9c]",
  "text-[#53bdeb]",
  "text-[#e542a3]",
  "text-[#ffa726]",
  "text-[#a78bfa]",
  "text-[#f87171]",
  "text-[#34d399]",
];

const PAGE_SIZE = 400;

const SAMPLE_CHAT = `[22/10/26, 11:14:55\u202fPM] Alex: \u200eMessages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them.
[22/10/26, 11:15:21\u202fPM] Alex: Hey! Are we still on for the weekend trip?
[22/10/26, 11:16:04\u202fPM] Sam: Yes! Just packing my stuff now
\u200e[22/10/26, 11:16:18\u202fPM] Sam: \u200eimage omitted
[22/10/26, 11:16:30\u202fPM] Alex: Looks awesome! Don't forget the charger 😅
[23/10/26, 9:30:10\u202fAM] Sam: \u200eYou deleted this message.
[23/10/26, 9:30:45\u202fAM] Sam: Check out this route: https://maps.google.com
[23/10/26, 9:31:12\u202fAM] Alex: \u200eMissed voice call, \u200eClick to call back
[23/10/26, 9:32:00\u202fAM] Sam: Calling you back in 2 mins!`;

function getSenderColor(sender: string, participants: string[]): string {
  const idx = participants.indexOf(sender);
  return SENDER_COLORS[(idx >= 0 ? idx : 0) % SENDER_COLORS.length];
}

function getChatTitle(fileName: string | null, participants: string[]): string {
  if (fileName) {
    const cleaned = fileName
      .replace(/\.txt$/i, "")
      .replace(/^WhatsApp Chat with /i, "")
      .trim();
    if (cleaned && cleaned !== "_chat") {
      return cleaned;
    }
  }
  if (participants.length > 0) {
    return participants.join(", ");
  }
  return "WhatsApp Chat";
}

function renderTextWithLinks(
  text: string,
  searchQuery: string
): React.ReactNode {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);

  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#027eb5] dark:text-[#53bdeb] hover:underline break-all"
        >
          {highlightSearch(part, searchQuery)}
        </a>
      );
    }
    return <React.Fragment key={idx}>{highlightSearch(part, searchQuery)}</React.Fragment>;
  });
}

function highlightSearch(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const segments = text.split(regex);
  return segments.map((seg, i) =>
    regex.test(seg) ? (
      <mark
        key={i}
        className="bg-yellow-300 dark:bg-yellow-500/40 text-inherit rounded-xs px-0.5"
      >
        {seg}
      </mark>
    ) : (
      seg
    )
  );
}

function MediaBadge({
  mediaType,
  filename,
}: {
  mediaType: Exclude<MediaType, null>;
  filename?: string;
}) {
  const config: Record<
    Exclude<MediaType, null>,
    { icon: React.ReactNode; label: string }
  > = {
    image: { icon: <ImageIcon className="w-4 h-4 shrink-0" />, label: "Photo omitted" },
    video: { icon: <Video className="w-4 h-4 shrink-0" />, label: "Video omitted" },
    audio: { icon: <Mic className="w-4 h-4 shrink-0" />, label: "Audio omitted" },
    gif: { icon: <Film className="w-4 h-4 shrink-0" />, label: "GIF omitted" },
    sticker: { icon: <Sticker className="w-4 h-4 shrink-0" />, label: "Sticker omitted" },
    document: {
      icon: <FileText className="w-4 h-4 shrink-0" />,
      label: filename ? `${filename}` : "Document omitted",
    },
    media: { icon: <ImageIcon className="w-4 h-4 shrink-0" />, label: "Media omitted" },
  };

  const { icon, label } = config[mediaType];

  return (
    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-black/5 dark:bg-white/10 text-[#54656f] dark:text-[#aebac1] text-xs font-medium mb-1">
      {icon}
      <span className="truncate">{label}</span>
    </div>
  );
}

export default function WhatsAppChatReaderPage() {
  const [parsedChat, setParsedChat] = useState<ParsedChat | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [selfName, setSelfName] = useState<string>("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [error, setError] = useState<string | null>(null);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadChatContent = (content: string, name: string | null) => {
    setError(null);
    const parsed = parseWhatsAppChat(content);
    if (parsed.messages.length === 0) {
      setError(
        "No WhatsApp messages could be detected in this file. Make sure it is an exported .txt chat file."
      );
      return;
    }
    setParsedChat(parsed);
    setFileName(name);
    setSelfName(parsed.suggestedSelf ?? parsed.participants[0] ?? "");
    setVisibleCount(PAGE_SIZE);
    setSearchQuery("");
    setSearchOpen(false);
    setActiveMatchIdx(0);
  };

  const handleFileDrop = async (file: File) => {
    try {
      const text = await file.text();
      loadChatContent(text, file.name);
    } catch {
      setError("Failed to read the selected file.");
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileDrop(file);
    }
    e.target.value = "";
  };

  const matchingMessageIds = useMemo(() => {
    if (!parsedChat || !searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return parsedChat.messages
      .filter(
        (m) =>
          m.text.toLowerCase().includes(q) ||
          (m.sender && m.sender.toLowerCase().includes(q)) ||
          (m.mediaFilename && m.mediaFilename.toLowerCase().includes(q))
      )
      .map((m) => m.id);
  }, [parsedChat, searchQuery]);

  // If searching, ensure all messages up to the active match are rendered
  useEffect(() => {
    if (matchingMessageIds.length > 0 && parsedChat) {
      const targetId = matchingMessageIds[activeMatchIdx] ?? matchingMessageIds[0];
      if (targetId >= visibleCount) {
        setVisibleCount(targetId + 50);
      }
      requestAnimationFrame(() => {
        const el = messageRefs.current.get(targetId);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }, [activeMatchIdx, matchingMessageIds, parsedChat, visibleCount]);

  const jumpMatch = (dir: 1 | -1) => {
    if (matchingMessageIds.length === 0) return;
    setActiveMatchIdx(
      (prev) =>
        (prev + dir + matchingMessageIds.length) % matchingMessageIds.length
    );
  };

  const scrollToTop = () => {
    chatContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToBottom = () => {
    if (parsedChat && visibleCount < parsedChat.messages.length) {
      setVisibleCount(parsedChat.messages.length);
      requestAnimationFrame(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior: "smooth",
          });
        }
      });
    } else if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  const visibleMessages: ParsedMessage[] = useMemo(() => {
    if (!parsedChat) return [];
    return parsedChat.messages.slice(0, visibleCount);
  }, [parsedChat, visibleCount]);

  const chatTitle = useMemo(() => {
    if (!parsedChat) return "";
    return getChatTitle(fileName, parsedChat.participants);
  }, [fileName, parsedChat]);

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-5xl mx-auto space-y-4">
        {!parsedChat ? (
          <div className="space-y-4">
            <DropZone
              onFileDrop={handleFileDrop}
              accept=".txt,text/plain"
              label="Upload Exported WhatsApp Chat (.txt)"
              description="Drag and drop your exported WhatsApp .txt file here, or click to select. Everything is parsed locally in your browser."
            />

            {error && (
              <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm">
                {error}
              </div>
            )}

            <div className="flex items-center justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadChatContent(SAMPLE_CHAT, "Sample Chat.txt")}
                className="gap-2"
              >
                <MessageSquareText className="w-4 h-4" />
                Load Sample Chat
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border overflow-hidden shadow-md flex flex-col h-[78vh] min-h-[540px] bg-[#efeae2] dark:bg-[#0b141a]">
            {/* WhatsApp Header */}
            <div className="bg-[#f0f2f5] dark:bg-[#202c33] px-4 py-2.5 border-b border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#00a884] text-white flex items-center justify-center font-semibold text-base shrink-0">
                  {chatTitle.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="font-semibold text-[#111b21] dark:text-[#e9edef] truncate text-sm sm:text-base">
                    {chatTitle}
                  </h2>
                  <p className="text-xs text-[#667781] dark:text-[#8696a0] truncate">
                    {parsedChat.totalMessages.toLocaleString()} messages
                    {parsedChat.dateRange
                      ? ` · ${parsedChat.dateRange.start} – ${parsedChat.dateRange.end}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {parsedChat.participants.length > 0 && (
                  <label className="flex items-center gap-1.5 text-xs bg-white dark:bg-[#2a3942] text-[#111b21] dark:text-[#e9edef] px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10">
                    <User className="w-3.5 h-3.5 text-[#00a884]" />
                    <span className="text-[#667781] dark:text-[#8696a0] hidden sm:inline">
                      Me:
                    </span>
                    <select
                      value={selfName}
                      onChange={(e) => setSelfName(e.target.value)}
                      className="bg-transparent font-medium focus:outline-none cursor-pointer max-w-[130px] truncate"
                    >
                      {parsedChat.participants.map((p) => (
                        <option
                          key={p}
                          value={p}
                          className="bg-white dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef]"
                        >
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <button
                  onClick={() => setSearchOpen((v) => !v)}
                  title="Search messages"
                  className={cn(
                    "p-2 rounded-lg transition-colors text-[#54656f] dark:text-[#aebac1] hover:bg-black/5 dark:hover:bg-white/10",
                    searchOpen && "bg-black/10 dark:bg-white/10 text-[#00a884]"
                  )}
                >
                  <Search className="w-4 h-4" />
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  title="Open another .txt file"
                  className="p-2 rounded-lg transition-colors text-[#54656f] dark:text-[#aebac1] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Upload className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                <button
                  onClick={() => {
                    setParsedChat(null);
                    setFileName(null);
                  }}
                  title="Close chat"
                  className="p-2 rounded-lg transition-colors text-[#54656f] dark:text-[#aebac1] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search Bar */}
            {searchOpen && (
              <div className="bg-[#f0f2f5] dark:bg-[#111b21] px-4 py-2 border-b border-black/10 dark:border-white/10 flex items-center gap-2 shrink-0">
                <Search className="w-4 h-4 text-[#667781] dark:text-[#8696a0] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setActiveMatchIdx(0);
                  }}
                  placeholder="Search messages or sender..."
                  autoFocus
                  className="flex-1 bg-white dark:bg-[#202c33] text-sm text-[#111b21] dark:text-[#e9edef] px-3 py-1.5 rounded-lg focus:outline-none placeholder:text-[#667781] dark:placeholder:text-[#8696a0]"
                />
                {searchQuery.trim() && (
                  <span className="text-xs text-[#667781] dark:text-[#8696a0] tabular-nums whitespace-nowrap">
                    {matchingMessageIds.length > 0
                      ? `${activeMatchIdx + 1} / ${matchingMessageIds.length}`
                      : "0 results"}
                  </span>
                )}
                <button
                  onClick={() => jumpMatch(-1)}
                  disabled={matchingMessageIds.length === 0}
                  className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-40 text-[#54656f] dark:text-[#aebac1]"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => jumpMatch(1)}
                  disabled={matchingMessageIds.length === 0}
                  className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-40 text-[#54656f] dark:text-[#aebac1]"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSearchOpen(false);
                  }}
                  className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[#54656f] dark:text-[#aebac1]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Chat Messages Viewport */}
            <div className="relative flex-1 overflow-hidden">
              <div
                ref={chatContainerRef}
                className="h-full overflow-y-auto px-3 sm:px-8 md:px-14 py-4 space-y-0.5"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(128,128,128,0.08) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              >
                {visibleMessages.map((msg, idx) => {
                  const prevMsg = idx > 0 ? visibleMessages[idx - 1] : null;
                  const showDateDivider = !prevMsg || msg.date !== prevMsg.date;
                  const isSelf = !msg.isSystem && msg.sender === selfName;
                  const isFirstInGroup =
                    !msg.isSystem &&
                    (!prevMsg ||
                      prevMsg.isSystem ||
                      prevMsg.sender !== msg.sender ||
                      showDateDivider);

                  const isActiveSearchMatch =
                    matchingMessageIds.length > 0 &&
                    matchingMessageIds[activeMatchIdx] === msg.id;

                  return (
                    <React.Fragment key={msg.id}>
                      {showDateDivider && (
                        <div className="flex justify-center my-3">
                          <span className="bg-white/90 dark:bg-[#182229] text-[#54656f] dark:text-[#8696a0] text-[11px] font-medium px-3 py-1 rounded-lg shadow-xs uppercase tracking-wide">
                            {msg.date}
                          </span>
                        </div>
                      )}

                      {msg.isSystem ? (
                        <div
                          ref={(el) => {
                            if (el) messageRefs.current.set(msg.id, el);
                          }}
                          className="flex justify-center my-2"
                        >
                          <div
                            className={cn(
                              "max-w-md text-center text-xs px-3 py-1.5 rounded-lg shadow-xs flex items-center gap-1.5",
                              /end-to-end encrypted/i.test(msg.text)
                                ? "bg-[#ffeecd] dark:bg-[#182229] text-[#54656f] dark:text-[#ffd279]"
                                : "bg-white/90 dark:bg-[#182229] text-[#54656f] dark:text-[#8696a0]"
                            )}
                          >
                            {/end-to-end encrypted/i.test(msg.text) && (
                              <Lock className="w-3 h-3 shrink-0" />
                            )}
                            <span>{highlightSearch(msg.text, searchQuery)}</span>
                          </div>
                        </div>
                      ) : (
                        <div
                          ref={(el) => {
                            if (el) messageRefs.current.set(msg.id, el);
                          }}
                          className={cn(
                            "flex w-full",
                            isSelf ? "justify-end" : "justify-start",
                            isFirstInGroup ? "mt-2.5" : "mt-0.5"
                          )}
                        >
                          <div
                            className={cn(
                              "relative max-w-[82%] sm:max-w-[68%] px-2.5 pt-1.5 pb-1.5 rounded-lg shadow-xs text-[14.2px] leading-[19px] break-words",
                              isSelf
                                ? "bg-[#d9fdd3] dark:bg-[#005c4b] text-[#111b21] dark:text-[#e9edef]"
                                : "bg-white dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef]",
                              isFirstInGroup && isSelf && "rounded-tr-none",
                              isFirstInGroup && !isSelf && "rounded-tl-none",
                              isActiveSearchMatch &&
                                "ring-2 ring-yellow-400 dark:ring-yellow-500"
                            )}
                          >
                            {/* Bubble tail for first message in a consecutive group */}
                            {isFirstInGroup && (
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute top-0 w-2.5 h-3 overflow-hidden",
                                  isSelf ? "-right-2" : "-left-2"
                                )}
                              >
                                <svg
                                  viewBox="0 0 8 13"
                                  className={cn(
                                    "w-full h-full",
                                    isSelf
                                      ? "fill-[#d9fdd3] dark:fill-[#005c4b]"
                                      : "fill-white dark:fill-[#202c33] -scale-x-100"
                                  )}
                                >
                                  <path d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" />
                                </svg>
                              </span>
                            )}

                            {/* Sender name on first incoming bubble of group */}
                            {isFirstInGroup && !isSelf && msg.sender && (
                              <div
                                className={cn(
                                  "text-xs font-semibold mb-0.5 leading-tight",
                                  getSenderColor(
                                    msg.sender,
                                    parsedChat.participants
                                  )
                                )}
                              >
                                {msg.sender}
                              </div>
                            )}

                            {/* Media omitted badge */}
                            {msg.mediaType && (
                              <MediaBadge
                                mediaType={msg.mediaType}
                                filename={msg.mediaFilename}
                              />
                            )}

                            {/* Message body */}
                            <div className="flex flex-wrap items-end gap-x-2">
                              {msg.isDeleted ? (
                                <span className="inline-flex items-center gap-1.5 italic text-[#667781] dark:text-[#8696a0] text-[13.5px]">
                                  <Ban className="w-3.5 h-3.5 shrink-0" />
                                  {highlightSearch(msg.text, searchQuery)}
                                </span>
                              ) : msg.isCall ? (
                                <span className="inline-flex items-center gap-1.5 text-[#54656f] dark:text-[#aebac1] text-[13.5px]">
                                  {/missed/i.test(msg.text) ? (
                                    <PhoneMissed className="w-3.5 h-3.5 text-red-500 shrink-0" />
                                  ) : (
                                    <Phone className="w-3.5 h-3.5 text-[#00a884] shrink-0" />
                                  )}
                                  {highlightSearch(msg.text, searchQuery)}
                                </span>
                              ) : msg.text ? (
                                <span className="whitespace-pre-wrap">
                                  {renderTextWithLinks(msg.text, searchQuery)}
                                </span>
                              ) : null}

                              {/* Timestamp + read ticks */}
                              <span className="ml-auto inline-flex items-center gap-1 text-[11px] leading-none text-[#667781] dark:text-[#8696a0] select-none pt-1 translate-y-0.5">
                                <span>{msg.displayTime}</span>
                                {isSelf && (
                                  <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}

                {/* Load more pagination for large chats */}
                {visibleCount < parsedChat.messages.length && (
                  <div className="flex items-center justify-center gap-2 py-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    >
                      Load next{" "}
                      {Math.min(
                        PAGE_SIZE,
                        parsedChat.messages.length - visibleCount
                      )}{" "}
                      messages
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setVisibleCount(parsedChat.messages.length)}
                    >
                      Show all ({parsedChat.messages.length - visibleCount} remaining)
                    </Button>
                  </div>
                )}
              </div>

              {/* Floating Quick Scroll Buttons */}
              <div className="absolute right-4 bottom-4 flex flex-col gap-1.5">
                <button
                  onClick={scrollToTop}
                  title="Jump to top"
                  className="w-9 h-9 rounded-full bg-white/90 dark:bg-[#202c33]/90 border border-black/10 dark:border-white/10 shadow-md flex items-center justify-center text-[#54656f] dark:text-[#aebac1] hover:bg-white dark:hover:bg-[#2a3942] transition-colors"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={scrollToBottom}
                  title="Jump to bottom"
                  className="w-9 h-9 rounded-full bg-white/90 dark:bg-[#202c33]/90 border border-black/10 dark:border-white/10 shadow-md flex items-center justify-center text-[#54656f] dark:text-[#aebac1] hover:bg-white dark:hover:bg-[#2a3942] transition-colors"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
