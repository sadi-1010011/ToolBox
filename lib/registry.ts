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
    id: "uuid-generator",
    name: "UUID Generator",
    category: "Developer",
    description: "Generate random v4 UUIDs.",
    icon: Key,
    keywords: ["uuid", "guid", "generate", "random", "unique", "developer"],
    route: "/tools/uuid-generator",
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
    id: "hash-calculator",
    name: "Hash Calculator",
    category: "Developer",
    description: "Calculate MD5, SHA1, SHA256 hashes.",
    icon: Hash,
    keywords: ["hash", "md5", "sha1", "sha256", "sha512", "developer", "crypto"],
    route: "/tools/hash-calculator",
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
