import {
  Braces,
  Regex,
  Key,
  Link,
  Hash,
  Binary,
  Type,
  CaseSensitive,
  ListMinus,
  Diff,
  Ruler,
  Percent,
  Calendar,
  Minimize,
  Crop,
  FileImage,
  FileKey,
  FileJson,
  Clock,
  CalendarDays,
  ShieldAlert,
  AlignLeft,
  QrCode,
  MessageSquare,
  ShieldCheck,
  FileCode2,
  FileText,
} from "lucide-react";
import { ForwardRefExoticComponent, RefAttributes } from "react";
import { LucideProps } from "lucide-react";

export type Category =
  | "Developer"
  | "Text"
  | "Numbers"
  | "Images"
  | "Files"
  | "Dates"
  | "Security"
  | "Generators";

export interface Tool {
  id: string;
  name: string;
  category: Category;
  description: string;
  icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
  keywords: string[];
  route: string;
}

export const tools: Tool[] = [
  // Developer
  {
    id: "json-formatter",
    name: "JSON Formatter",
    category: "Developer",
    description: "Format, validate, and minify JSON data.",
    icon: Braces,
    keywords: ["json", "format", "minify", "validate", "pretty"],
    route: "/tools/json-formatter",
  },
  {
    id: "regex-tester",
    name: "Regex Tester",
    category: "Developer",
    description: "Test and debug regular expressions live.",
    icon: Regex,
    keywords: ["regex", "regular expression", "test", "match", "developer"],
    route: "/tools/regex-tester",
  },

  {
    id: "url-encoder-decoder",
    name: "URL Encoder/Decoder",
    category: "Developer",
    description: "Encode or decode URL strings.",
    icon: Link,
    keywords: ["url", "encode", "decode", "uri", "component", "developer"],
    route: "/tools/url-encoder-decoder",
  },

  {
    id: "base64-encoder",
    name: "Base64 Encoder/Decoder",
    category: "Developer",
    description: "Encode and decode base64 strings.",
    icon: Binary,
    keywords: ["base64", "encode", "decode", "text", "developer"],
    route: "/tools/base64-encoder",
  },
  // Text
  {
    id: "word-counter",
    name: "Word & Character Counter",
    category: "Text",
    description: "Count words, characters, lines, and paragraphs.",
    icon: Type,
    keywords: ["word", "character", "count", "text", "length", "lines"],
    route: "/tools/word-counter",
  },
  {
    id: "case-converter",
    name: "Case Converter",
    category: "Text",
    description: "Convert text between different letter cases.",
    icon: CaseSensitive,
    keywords: ["case", "uppercase", "lowercase", "camelcase", "pascalcase", "snake", "kebab", "text"],
    route: "/tools/case-converter",
  },
  {
    id: "duplicate-line-remover",
    name: "Duplicate Line Remover",
    category: "Text",
    description: "Remove duplicate lines from text.",
    icon: ListMinus,
    keywords: ["duplicate", "remove", "lines", "unique", "text"],
    route: "/tools/duplicate-line-remover",
  },
  {
    id: "text-diff",
    name: "Text Diff",
    category: "Text",
    description: "Compare two texts and highlight differences.",
    icon: Diff,
    keywords: ["diff", "compare", "text", "difference", "changes"],
    route: "/tools/text-diff",
  },
  {
    id: "markdown-editor",
    name: "Markdown Viewer & Editor",
    category: "Text",
    description: "Write and preview GitHub-flavored Markdown side by side, or export HTML.",
    icon: FileText,
    keywords: ["markdown", "md", "viewer", "editor", "preview", "html", "gfm", "text"],
    route: "/tools/markdown-editor",
  },
  // Numbers
  {
    id: "unit-converter",
    name: "Unit Converter",
    category: "Numbers",
    description: "Convert length, weight, temperature, area, volume, and more.",
    icon: Ruler,
    keywords: ["unit", "convert", "length", "weight", "temperature", "numbers"],
    route: "/tools/unit-converter",
  },
  {
    id: "percentage-calculator",
    name: "Percentage Calculator",
    category: "Numbers",
    description: "Easily calculate percentages, increases, and decreases.",
    icon: Percent,
    keywords: ["percent", "calculator", "math", "numbers", "fraction"],
    route: "/tools/percentage-calculator",
  },
  {
    id: "date-difference",
    name: "Age / Date Difference",
    category: "Numbers",
    description: "Calculate the exact time difference between two dates.",
    icon: Calendar,
    keywords: ["date", "time", "difference", "age", "calculator", "days", "months", "years"],
    route: "/tools/date-difference",
  },
  // Images
  {
    id: "image-compressor",
    name: "Image Compressor",
    category: "Images",
    description: "Compress images locally to reduce file size.",
    icon: Minimize,
    keywords: ["image", "compress", "size", "reduce", "picture", "photo"],
    route: "/tools/image-compressor",
  },
  {
    id: "image-resizer",
    name: "Image Resizer",
    category: "Images",
    description: "Resize images by width, height, or percentages.",
    icon: Crop,
    keywords: ["image", "resize", "scale", "crop", "width", "height", "photo"],
    route: "/tools/image-resizer",
  },
  {
    id: "image-converter",
    name: "Image Converter",
    category: "Images",
    description: "Convert images between PNG, JPG, and WebP formats.",
    icon: FileImage,
    keywords: ["image", "convert", "format", "png", "jpg", "jpeg", "webp"],
    route: "/tools/image-converter",
  },
  {
    id: "image-metadata",
    name: "Image Metadata & Stripper",
    category: "Images",
    description: "Inspect EXIF, camera, and GPS metadata, and download a stripped copy.",
    icon: ShieldCheck,
    keywords: ["exif", "metadata", "gps", "privacy", "strip", "remove", "image", "photo"],
    route: "/tools/image-metadata",
  },
  {
    id: "svg-viewer",
    name: "SVG Viewer & Optimizer",
    category: "Images",
    description: "Preview SVGs on custom backgrounds, minify, and export React JSX or Data URIs.",
    icon: FileCode2,
    keywords: ["svg", "vector", "optimize", "minify", "react", "jsx", "data uri", "preview"],
    route: "/tools/svg-viewer",
  },
  // Files
  {
    id: "file-hash",
    name: "File Hash",
    category: "Files",
    description: "Calculate secure hashes (SHA-256, etc.) for any file locally.",
    icon: FileKey,
    keywords: ["file", "hash", "checksum", "sha", "security", "verify"],
    route: "/tools/file-hash",
  },
  {
    id: "json-csv",
    name: "JSON ↔ CSV",
    category: "Files",
    description: "Convert data between JSON and CSV formats.",
    icon: FileJson,
    keywords: ["json", "csv", "convert", "data", "format", "excel", "table"],
    route: "/tools/json-csv",
  },
  {
    id: "whatsapp-chat-reader",
    name: "WhatsApp Chat Reader",
    category: "Files",
    description: "Read exported WhatsApp .txt chats in an authentic WhatsApp-style view.",
    icon: MessageSquare,
    keywords: ["whatsapp", "chat", "reader", "txt", "export", "messages", "viewer"],
    route: "/tools/whatsapp-chat-reader",
  },
  // Dates
  {
    id: "timestamp-converter",
    name: "Timestamp Converter",
    category: "Dates",
    description: "Convert Unix timestamps to human-readable dates and vice versa.",
    icon: Clock,
    keywords: ["time", "timestamp", "unix", "epoch", "date", "convert", "iso"],
    route: "/tools/timestamp-converter",
  },
  {
    id: "date-calculator",
    name: "Date Calculator",
    category: "Dates",
    description: "Add or subtract days, weeks, months, or years from a date.",
    icon: CalendarDays,
    keywords: ["date", "calculate", "add", "subtract", "days", "weeks", "math"],
    route: "/tools/date-calculator",
  },
  // Security
  {
    id: "text-hash-generator",
    name: "Text Hash Generator",
    category: "Security",
    description: "Calculate MD5, SHA1, SHA256 hashes for text.",
    icon: Hash,
    keywords: ["hash", "md5", "sha1", "sha256", "sha512", "security", "crypto", "text"],
    route: "/tools/text-hash-generator",
  },
  {
    id: "password-generator",
    name: "Password Generator",
    category: "Security",
    description: "Generate secure, random passwords locally.",
    icon: ShieldAlert,
    keywords: ["password", "generate", "security", "random", "strong", "secure"],
    route: "/tools/password-generator",
  },
  // Generators
  {
    id: "uuid-generator",
    name: "UUID Generator",
    category: "Generators",
    description: "Generate random v4 UUIDs.",
    icon: Key,
    keywords: ["uuid", "guid", "generate", "random", "unique", "developer"],
    route: "/tools/uuid-generator",
  },
  {
    id: "lorem-ipsum",
    name: "Lorem Ipsum",
    category: "Generators",
    description: "Generate placeholder text in words, sentences, or paragraphs.",
    icon: AlignLeft,
    keywords: ["lorem", "ipsum", "placeholder", "text", "generate", "dummy"],
    route: "/tools/lorem-ipsum",
  },
  {
    id: "qr-code",
    name: "QR Code Generator",
    category: "Generators",
    description: "Generate and download QR codes locally.",
    icon: QrCode,
    keywords: ["qr", "code", "generate", "barcode", "scan", "link", "download"],
    route: "/tools/qr-code",
  },
];

export const categories: Category[] = [
  "Developer",
  "Text",
  "Numbers",
  "Images",
  "Files",
  "Dates",
  "Security",
  "Generators",
];
