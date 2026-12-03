export type MediaType =
  | "image"
  | "video"
  | "audio"
  | "gif"
  | "sticker"
  | "document"
  | "media"
  | null;

export interface ParsedMessage {
  id: number;
  date: string;
  time: string;
  displayTime: string;
  sender: string | null;
  text: string;
  isSystem: boolean;
  isDeleted: boolean;
  isCall: boolean;
  mediaType: MediaType;
  mediaFilename?: string;
}

export interface ParsedChat {
  messages: ParsedMessage[];
  participants: string[];
  suggestedSelf: string | null;
  totalMessages: number;
  dateRange: { start: string; end: string } | null;
}

// Strip invisible directional marks (LRM, RLM, BOM) and normalize narrow/non-breaking spaces
function cleanDirectionalMarks(str: string): string {
  return str.replace(/[\u200e\u200f\ufeff]/g, "");
}

function normalizeSpaces(str: string): string {
  return str.replace(/[\u202f\u00a0]/g, " ");
}

/**
 * Format time like "11:14:55 PM" -> "11:14 PM" or "23:14:55" -> "23:14"
 * to match WhatsApp's clean bubble timestamp display.
 */
function formatDisplayTime(rawTime: string): string {
  const normalized = normalizeSpaces(rawTime).trim();
  const match = normalized.match(/^(\d{1,2}:\d{2})(?::\d{2})?(\s*[APap][Mm])?$/);
  if (match) {
    const hhmm = match[1];
    const ampm = match[2] ? ` ${match[2].trim().toUpperCase()}` : "";
    return `${hhmm}${ampm}`;
  }
  return normalized;
}

// iOS format: [DD/MM/YY, HH:MM:SS AM] Sender: Message (or without seconds / 24h)
const IOS_LINE_REGEX =
  /^\[(\d{1,4}[\/\.-]\d{1,2}[\/\.-]\d{1,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:[\s\u202f\u00a0]*[APap][Mm])?)\]\s*(.*)$/;

// Android format: DD/MM/YY, HH:MM - Sender: Message (or with seconds / AM/PM)
const ANDROID_LINE_REGEX =
  /^(\d{1,4}[\/\.-]\d{1,4}[\/\.-]\d{1,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:[\s\u202f\u00a0]*[APap][Mm])?)\s*[-–]\s*(.*)$/;

const SYSTEM_PATTERNS = [
  /^Messages and calls are end-to-end encrypted/i,
  /^You created group/i,
  /^.+ created group/i,
  /^You added /i,
  /^.+ added /i,
  /^.+ joined using this group's invite link/i,
  /^You left$/i,
  /^.+ left$/i,
  /^You removed /i,
  /^.+ removed /i,
  /^You changed the subject/i,
  /^.+ changed the subject/i,
  /^You changed this group's icon/i,
  /^.+ changed this group's icon/i,
  /^You changed the group description/i,
  /^.+ changed the group description/i,
  /^Your security code with .+ changed/i,
  /^Waiting for this message/i,
];

const MEDIA_SUFFIX_REGEX =
  /(?:^|\s)(image|video|audio|GIF|sticker|document)\s+omitted$/i;

function classifyContent(rawBody: string): {
  text: string;
  isSystem: boolean;
  isDeleted: boolean;
  isCall: boolean;
  mediaType: MediaType;
  mediaFilename?: string;
} {
  const cleaned = cleanDirectionalMarks(rawBody).trim();

  // Check encryption / system notices
  if (SYSTEM_PATTERNS.some((re) => re.test(cleaned))) {
    return {
      text: cleaned,
      isSystem: true,
      isDeleted: false,
      isCall: false,
      mediaType: null,
    };
  }

  // Check deleted messages
  if (
    /^This message was deleted\.?$/i.test(cleaned) ||
    /^You deleted this message\.?$/i.test(cleaned)
  ) {
    return {
      text: cleaned,
      isSystem: false,
      isDeleted: true,
      isCall: false,
      mediaType: null,
    };
  }

  // Check call logs
  if (
    /^(Missed (?:voice|video) call|Voice call|Video call)/i.test(cleaned)
  ) {
    return {
      text: cleaned,
      isSystem: false,
      isDeleted: false,
      isCall: true,
      mediaType: null,
    };
  }

  // Check Android <Media omitted>
  if (/^<Media omitted>$/i.test(cleaned)) {
    return {
      text: "",
      isSystem: false,
      isDeleted: false,
      isCall: false,
      mediaType: "media",
    };
  }

  // Check iOS omitted media (standalone or with caption/filename)
  const mediaMatch = cleaned.match(MEDIA_SUFFIX_REGEX);
  if (mediaMatch) {
    const kind = mediaMatch[1].toLowerCase() as Exclude<MediaType, null | "media">;
    const prefix = cleaned.slice(0, mediaMatch.index).trim();
    if (kind === "document" && prefix) {
      return {
        text: "",
        isSystem: false,
        isDeleted: false,
        isCall: false,
        mediaType: "document",
        mediaFilename: prefix,
      };
    }
    return {
      text: prefix,
      isSystem: false,
      isDeleted: false,
      isCall: false,
      mediaType: kind,
    };
  }

  return {
    text: cleaned,
    isSystem: false,
    isDeleted: false,
    isCall: false,
    mediaType: null,
  };
}

export function parseWhatsAppChat(rawContent: string): ParsedChat {
  const normalized = rawContent.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalized.split("\n");

  const messages: ParsedMessage[] = [];
  const participantSet = new Set<string>();
  let detectedSelfFromDeleted: string | null = null;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    // Strip leading invisible directional marks before matching timestamp header
    const lineForMatch = rawLine.replace(/^[\u200e\u200f\ufeff]+/, "");

    const headerMatch =
      lineForMatch.match(IOS_LINE_REGEX) ||
      lineForMatch.match(ANDROID_LINE_REGEX);

    if (headerMatch) {
      const date = headerMatch[1].trim();
      const time = normalizeSpaces(headerMatch[2]).trim();
      const displayTime = formatDisplayTime(time);
      const rest = headerMatch[3];

      // Split "Sender: Message" on the first ": "
      const colonIdx = rest.indexOf(": ");
      let sender: string | null = null;
      let body = rest;

      if (colonIdx > 0) {
        sender = cleanDirectionalMarks(rest.slice(0, colonIdx)).trim();
        body = rest.slice(colonIdx + 2);
      }

      const classified = classifyContent(body);
      const isSystem = sender === null || classified.isSystem;

      if (!isSystem && sender) {
        participantSet.add(sender);
        if (
          classified.isDeleted &&
          /^You deleted this message\.?$/i.test(classified.text)
        ) {
          detectedSelfFromDeleted = sender;
        }
      }

      messages.push({
        id: messages.length,
        date,
        time,
        displayTime,
        sender: isSystem ? null : sender,
        text: classified.text,
        isSystem,
        isDeleted: classified.isDeleted,
        isCall: classified.isCall,
        mediaType: classified.mediaType,
        mediaFilename: classified.mediaFilename,
      });
    } else if (messages.length > 0) {
      // Continuation line of the previous message
      const prev = messages[messages.length - 1];
      const cleanedLine = cleanDirectionalMarks(rawLine);
      prev.text = prev.text ? `${prev.text}\n${cleanedLine}` : cleanedLine;
    }
  }

  const participants = Array.from(participantSet);
  const suggestedSelf =
    detectedSelfFromDeleted ??
    (participants.length >= 2 ? participants[1] : participants[0] ?? null);

  const dateRange =
    messages.length > 0
      ? { start: messages[0].date, end: messages[messages.length - 1].date }
      : null;

  return {
    messages,
    participants,
    suggestedSelf,
    totalMessages: messages.length,
    dateRange,
  };
}
