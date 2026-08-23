Build a production-quality **offline-first utility toolbox application called “ToolBox”** using **Next.js**.

The attached UI screenshot is the **primary visual reference**. Recreate its overall visual language, spacing, hierarchy, proportions, navigation, card styles, typography, and mobile-first experience. Do not blindly copy every pixel; improve usability where appropriate while preserving the same design direction.

## 1. Product Vision

ToolBox is a collection of simple, practical utilities that users can access instantly.

The core principles are:

- **Fast**
- **Minimal**
- **Offline-first**
- **Private**
- **No account required**
- **No unnecessary backend**
- **No data uploads**
- **Simple navigation**
- **Consistent tool experience**

Whenever technically possible, all processing must happen **entirely on the user's device/browser**.

The application should feel like a **digital Swiss Army knife** rather than a conventional SaaS dashboard.

---

# 2. Overall UI

Use the attached screenshot as the primary design reference.

The visual style should be:

- Minimal
- Clean
- Modern
- Slightly technical
- Professional
- Mobile-first
- Spacious without wasting screen space
- Subtle borders
- Light shadows only where useful
- Consistent rounded corners
- Strong typography hierarchy
- Restrained blue accent color
- Excellent dark-mode support

Avoid:

- Excessive gradients
- Glassmorphism
- Large decorative illustrations
- Excessive animations
- Huge hero sections
- Marketing-style layouts
- Unnecessary badges
- Clutter
- Excessive rounded/pill elements

The application should feel like a **native utility application**, not a marketing website.

---

# 3. Main Navigation

Create four primary navigation destinations:

- **Tools**
- **Favorites**
- **Recent**
- **Settings**

On mobile, use a fixed bottom navigation bar similar to the provided design.

On desktop, adapt the navigation appropriately into a compact sidebar or top navigation while preserving the same information architecture.

The active navigation item should have a clear but subtle visual distinction.

---

# 4. Home / Tools Screen

The main screen should contain:

### Header

Display:

- ToolBox logo/icon
- ToolBox name
- Search icon or compact command shortcut on larger screens

Keep the header compact.

### Search

Create a prominent search field:

> Search tools, formats, or utilities

It should search across:

- Tool names
- Categories
- Descriptions
- Keywords

Search results should update immediately as the user types.

Include keyboard support:

- `⌘ K` on macOS
- `Ctrl K` on Windows/Linux

Opening the shortcut should focus the search field or open a command palette.

### Categories

Create horizontally scrollable category chips:

- Developer
- Text
- Numbers
- Images
- Files
- Dates
- Security
- Generators

The active category should use the primary blue accent.

Do not allow category chips to wrap awkwardly on mobile. Use horizontal scrolling.

### Favorites

Show the user's favorite tools.

Each favorite should be represented by a compact tool card containing:

- Icon
- Tool name
- Short description

Include:

> Manage →

If there are no favorites, show a minimal empty state explaining how to add one.

### Recently Used

Show recently opened tools.

Include:

> Clear

Recent tools should be stored locally.

Do not require an account.

### All Tools

Provide an obvious way to access the complete tool library.

Organize tools by category.

---

# 5. Tool Cards

Create a reusable ToolCard component.

Each card should contain:

- Tool icon
- Tool name
- Short description
- Favorite button where appropriate

Example:

```text
{}  JSON Formatter
    Format, validate, and minify JSON data.
```

Cards should have:

- Consistent height
- Consistent padding
- Subtle border
- Clear hover state
- Clear active/focus state
- Keyboard accessibility

On mobile, cards should be comfortable to tap.

Do not make every card unnecessarily large.

---

# 6. Tool Page System

Every utility should follow the same general structure.

Example:

```text
JSON Formatter

Format, validate, and minify JSON data.

┌───────────────────────────────┐
│ Paste JSON here...            │
│                               │
│                               │
└───────────────────────────────┘

[ Format ] [ Minify ]

Result

┌───────────────────────────────┐
│ {                             │
│   "name": "ToolBox"           │
│ }                             │
└───────────────────────────────┘

[ Copy ] [ Download ] [ Clear ]
```

Every tool should have:

- Tool title
- Description
- Input area
- Controls
- Output/result area
- Primary action
- Secondary actions
- Clear/reset functionality
- Helpful validation/error messages
- Copy functionality where applicable
- Download functionality where applicable

Create a reusable layout/system so that new utilities can be added without reinventing the UI.

---

# 7. Initial Tool Set

Implement the following tools first.

## Developer

### JSON Formatter
Features:

- Format JSON
- Minify JSON
- Validate JSON
- Copy formatted JSON
- Clear
- Error location/message where possible

### Regex Tester
Features:

- Regex input
- Test string input
- Match highlighting
- Match count
- Common regex flags
- Clear/reset

### UUID Generator
Features:

- Generate UUID v4
- Generate multiple UUIDs
- Copy individual UUID
- Copy all
- Clear

### URL Encoder / Decoder
Features:

- Encode URL/string
- Decode URL/string
- Swap direction
- Copy result
- Clear

### Hash Calculator
Support browser-safe hashing algorithms such as:

- SHA-1
- SHA-256
- SHA-384
- SHA-512

Clearly distinguish supported algorithms from insecure/legacy ones.

### Base64 Encoder / Decoder
Features:

- Encode text
- Decode text
- Copy
- Clear

---

# 8. Text Tools

Implement:

### Word Counter

Display:

- Words
- Characters
- Characters without spaces
- Lines
- Paragraphs

### Case Converter

Support:

- UPPERCASE
- lowercase
- Title Case
- Sentence case
- camelCase
- PascalCase
- snake_case
- kebab-case

### Duplicate Line Remover

Features:

- Remove duplicate lines
- Preserve order
- Optional case sensitivity

### Line Sorter

Support:

- A → Z
- Z → A
- Numeric ascending
- Numeric descending
- Reverse
- Randomize

### Text Diff

Allow users to compare two text inputs and visually identify differences.

---

# 9. Number / Date Tools

Implement:

### Unit Converter

Support common units:

- Length
- Weight
- Temperature
- Area
- Volume
- Speed
- Data

### Percentage Calculator

Support common operations:

- X% of Y
- Percentage increase
- Percentage decrease
- Percentage difference

### Date Difference

Calculate:

- Days
- Weeks
- Months
- Years

### Timestamp Converter

Support:

- Unix timestamp → readable date
- Date → Unix timestamp
- Seconds and milliseconds

Clearly display timezone information.

---

# 10. Image Tools

Implement browser-local image processing tools.

### Image Resizer

- Upload image
- Width
- Height
- Maintain aspect ratio
- Download result

### Image Compressor

- Upload image
- Quality control
- Output format
- Estimated original/result size
- Download

### Image Converter

Support common browser-friendly formats such as:

- PNG
- JPEG
- WebP

### Image Cropper

- Upload
- Crop area
- Preview
- Download

### Color Picker / Converter

Support:

- HEX
- RGB
- HSL

Provide color preview and easy copy buttons.

---

# 11. Security / Privacy

The application should emphasize local processing.

Wherever possible:

- Do not upload user input
- Do not send files to a server
- Do not store sensitive data remotely
- Do not require authentication

Add a subtle local/offline indicator such as:

> ● Local

or:

> Works offline

Provide a small explanation somewhere in Settings:

> ToolBox processes supported data directly on your device. Your files and inputs are not uploaded.

Do not make exaggerated security claims.

---

# 12. Offline Experience

The application must remain usable without an internet connection after the initial installation/cache.

Implement proper offline behavior.

The user should be able to:

1. Visit ToolBox.
2. Load the application.
3. Install/use it as a PWA.
4. Disconnect from the internet.
5. Continue using supported tools.

Do not design any core feature that depends on a server/API unless absolutely necessary.

Show a graceful offline state rather than an error page when connectivity is unavailable.

---

# 13. Local Data

Use local browser storage for:

### Favorites

Store:

- Tool ID
- Favorite state

### Recent Tools

Store:

- Tool ID
- Last used timestamp

Limit recent history to a reasonable number, such as the latest 10–20 tools.

Provide:

> Clear Recent

and:

> Remove Favorites

actions.

Settings and preferences should also persist locally.

Do not create an authentication system.

---

# 14. Command Palette

Implement a command palette accessible through:

`⌘ K`

or:

`Ctrl K`

It should allow users to search tools quickly.

Example:

```text
Search ToolBox

> json

JSON Formatter
JSON Validator

> image

Image Resizer
Image Compressor
Image Converter
Color Picker
```

Keyboard navigation should work:

- Arrow Up
- Arrow Down
- Enter
- Escape

The command palette should feel extremely fast.

---

# 15. Settings

Create a simple settings page.

Include:

### Appearance

- Light
- Dark
- System

### Data

- Clear Recent Tools
- Clear Favorites
- Reset all local data

### Application

- Offline/local processing information
- Version information

Do not overload Settings with unnecessary options.

---

# 16. Responsive Design

The application must be designed mobile-first but work beautifully on:

- Small phones
- Large phones
- Tablets
- Laptops
- Desktop monitors

Mobile:

- Bottom navigation
- Full-width tool inputs
- Compact cards
- Horizontally scrollable categories
- Comfortable touch targets

Desktop:

- More efficient use of horizontal space
- Optional sidebar/navigation
- Tool workspace can use two-column layouts where appropriate
- Avoid excessive empty space

Do not simply stretch the mobile UI onto desktop.

---

# 17. Accessibility

Build the interface with accessibility as a requirement.

Ensure:

- Semantic HTML
- Keyboard navigation
- Visible focus states
- Proper labels
- Accessible buttons
- Accessible form controls
- Good color contrast
- Screen-reader-friendly names
- No interaction that depends exclusively on hover

Every tool should be usable without a mouse.

---

# 18. Performance

The application should feel extremely fast.

Avoid unnecessary client-side JavaScript where possible.

For CPU-heavy utilities:

- Keep the UI responsive.
- Use background processing where appropriate.
- Avoid blocking the main interface.

Large files should not freeze the application.

Do not load every heavy utility/library on the initial page.

Tools should be loaded only when needed.

---

# 19. Error Handling

Errors should be understandable to normal users.

Bad:

> Unexpected token at position 173

Better:

> Invalid JSON. Check the value near line 8.

Technical details can be expandable where useful.

Never allow an invalid input to crash the application.

Every tool should have:

- Empty state
- Loading state where required
- Success state
- Error state
- Reset state

---

# 20. Micro-interactions

Keep animations subtle.

Use animation only when it improves feedback:

- Copy confirmation
- Tool selection
- Favorite toggle
- Search results
- Page transitions
- Toast notifications

Avoid:

- Large entrance animations
- Excessive bouncing
- Decorative motion

The app should feel **instant**.

---

# 21. Architecture / Code Quality

Structure the application so tools are modular.

Create a central tool registry containing information such as:

- ID
- Name
- Category
- Description
- Icon
- Keywords
- Route
- Favorite availability

This registry should power:

- Search
- Categories
- Favorites
- Recent tools
- Command palette
- All Tools page

Avoid duplicating tool metadata throughout the application.

Each tool should be independently maintainable.

Create reusable components for:

- Tool layout
- Tool header
- Input area
- Output area
- Action buttons
- Tool cards
- Search
- Command palette
- Category navigation
- Empty states
- Error states
- Toast notifications
- Favorites
- Recent history

---

# 22. Visual Details

Follow the supplied screenshot closely.

Important visual characteristics:

- Soft off-white/light background rather than pure white
- Dark navy/near-black text
- Strong blue primary accent
- Thin subtle borders
- Minimal shadows
- Compact icons
- Clean geometric spacing
- Professional typography
- Rounded but restrained UI elements

Maintain consistent spacing throughout the application.

Do not introduce random colors for different tools.

Icons should be simple line-style icons and visually consistent.

---

# 23. Important Product Rule

Do not turn ToolBox into a generic dashboard.

The user should be able to perform a task in the fewest possible steps.

The ideal interaction is:

```text
Open ToolBox
      ↓
Search / select tool
      ↓
Enter data
      ↓
Get result
      ↓
Copy / Download
      ↓
Done
```

The interface should always prioritize this flow.

---

# 24. Development Quality

Build the application as if it is going to be publicly released.

Requirements:

- Clean reusable components
- Strong TypeScript typing
- No unnecessary dependencies
- No placeholder functionality presented as complete
- No fake backend/API calls
- No hardcoded duplicated tool metadata
- Proper responsive behavior
- Proper loading/error/empty states
- Good accessibility
- Good performance
- Maintainable folder structure
- Clear naming conventions

Do not build all tools as one giant component.

---

# 25. Final Goal

The finished product should feel like:

> **“I need to quickly do something. I'll open ToolBox.”**

It should be significantly faster and less annoying than searching Google for an individual utility.

Prioritize **utility over decoration, speed over complexity, and privacy over unnecessary cloud functionality.**

Start by implementing the application shell, navigation, tool registry, search, favorites, recent tools, command palette, responsive layout, PWA/offline experience, and the initial core tools. Then expand the tool library using the same reusable system.