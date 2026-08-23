# ToolBox

**ToolBox** is a fast, minimal, offline-first digital Swiss Army knife built with [Next.js 15](https://nextjs.org/). It provides a collection of essential utilities for developers, writers, and power users, entirely processed locally on your device for maximum privacy and speed.

![ToolBox Screenshot](https://via.placeholder.com/800x450.png?text=ToolBox+-+Local+Utilities)

## Features

- 🔒 **100% Private & Local**: All tools run entirely in your browser. No data is ever sent to a server.
- ⚡ **Lightning Fast**: Built with Next.js App Router and Turbopack for instant loading and interactions.
- 🌐 **Offline-First PWA**: Install it on your device and use it anywhere, even without an internet connection.
- ⌨️ **Keyboard Navigable**: Press `Cmd+K` (or `Ctrl+K`) to open the Command Palette and instantly jump to any tool.
- 🌓 **Dark/Light Mode**: Seamless system-aware theming built with Tailwind CSS.
- 💾 **Local Persistence**: Your favorite tools, recent history, and settings are saved securely in your browser's local storage.

## Available Tools

### Developer Tools
- **JSON Formatter**: Format, minify, and validate JSON payloads.
- **Regex Tester**: Test regular expressions with real-time visual match highlighting.
- **UUID Generator**: Generate up to 100 bulk v4 UUIDs instantly.
- **URL Encoder/Decoder**: Safely encode or decode URL components.
- **Base64 Encoder/Decoder**: Convert text to and from Base64 encoding.
- **Hash Calculator**: Calculate SHA-1, SHA-256, SHA-384, and SHA-512 hashes using the WebCrypto API.

### Numbers & Dates
- **Unit Converter**: A comprehensive offline unit converter for Length, Weight, Temperature, Area, Volume, Speed, and Data.
- **Percentage Calculator**: Easily calculate percentage of, what percent is, and percentage change.
- **Age / Date Difference**: Calculate the exact time difference (years, months, days, and total days) between two dates.

### Text Tools
- **Word & Character Counter**: Get real-time stats for words, characters, lines, and paragraphs.
- **Case Converter**: Transform text between UPPERCASE, lowercase, Title Case, camelCase, PascalCase, snake_case, and kebab-case.
- **Duplicate Line Remover**: Clean up lists by removing duplicate lines (with options for case sensitivity and whitespace handling).
- **Text Diff**: Visually compare two texts with word-level or line-level difference highlighting.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Building for Production

To build the app for production and test the offline capabilities:

```bash
npm run build
npm run start
```

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **PWA**: [@ducanh2912/next-pwa](https://www.npmjs.com/package/@ducanh2912/next-pwa)
- **Diffing**: [diff](https://www.npmjs.com/package/diff)

## License

This project is licensed under the MIT License.
