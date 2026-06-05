# Document Manager

A lightweight Windows desktop app for managing a personal Markdown document library. Built with Tauri v2 + React + TypeScript + Tailwind CSS.

## Introduction

Document Manager is a local Markdown document management tool that helps you browse, search, and organize `.md` files.

**Core Features:**

- **File Browser** — FOLDERS tree panel for browsing all Markdown files by directory
- **Tag System** — YAML frontmatter-based tags with add, edit, and filter support
- **File Operations** — Create, rename, copy path, delete (recycle bin)
- **Typora Integration** — Open documents in Typora via double-click or Enter
- **Dark Theme** — Modern dark UI with high information density

## Installation

**Prerequisites:** Windows 10+ (WebView2 included), [Typora](https://typora.io/)

1. Download the latest `document-manager_*.exe` installer from [Releases]()
2. Run the installer — no external dependencies required
3. Launch from the Start Menu or Desktop shortcut

## Quick Start

**First launch** opens a setup wizard. Configure two settings to get started:

1. **Typora Executable Path** — e.g. `C:\Program Files\Typora\Typora.exe`
2. **Document Library Folder** — the root directory containing your Markdown files

Once configured, the app scans your library and displays all files. You can change these later via **Settings** (`Ctrl+,`).

**Common Operations:**

| Operation | How |
|-----------|-----|
| Open document | Double-click file, or select and press `Enter` |
| New document | Right-click menu → New File, or `Ctrl+N` |
| Edit tags | Right-click document → Edit Tags |
| Refresh panel | Click the refresh icon next to FOLDERS |

---

## Tag System

Document Manager stores tags in **YAML frontmatter** at the top of each Markdown file, compatible with Typora and other editors.

### Format

```markdown
---
tags:
  - project-alpha
  - meeting
---

# Document Title

Content goes here...
```

### Rules

| Rule | Detail |
|------|--------|
| Location | YAML frontmatter block at the very start of the file, between `---` delimiters |
| Key name | `tags` (required) |
| Format | YAML list (`- tag`) or inline array (`[tag1, tag2]`) |
| Characters | Letters, numbers, hyphens (`-`), underscores (`_`), forward slashes (`/`) |
| Max length | 50 characters per tag |
| Matching | Case-insensitive when filtering |

New documents are created with a minimal frontmatter template:

```markdown
---
tags:
---

# My Document
```

### Filtering by Tags

Click any tag in the TAGS section of the sidebar to filter documents. Multiple tags can be combined (documents matching any selected tag are shown). Use the filter bar at the top to remove individual tags or clear all.

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Open document in Typora |
| `F2` | Rename |
| `Delete` | Delete (move to Recycle Bin) |
| `Ctrl+N` | New document |
| `Ctrl+Shift+N` | New folder |
| `Ctrl+Shift+C` | Copy file path |
| `Ctrl+F` | Focus search bar |
| `Escape` | Close dialog / Deselect |
| `Ctrl+,` | Open Settings |

---

## Configuration

Configuration is stored in `config/config.json` next to the executable.

To use a custom config directory:

```cmd
set DM_CONFIG_DIR=D:\MyConfig\doc-manager
```

---

## Development

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://www.rust-lang.org/) (MSVC toolchain)
- [Visual Studio 2022](https://visualstudio.microsoft.com/) (MSVC build tools)

### Setup

```bash
git clone https://github.com/.../document-manager.git
cd document-manager
npm install
npm run tauri dev
```

### Build

```bash
npm run tauri build
```

Output is in `src-tauri/target/release/bundle/`.

### Project Structure

```
├── src-tauri/              # Rust backend (Tauri v2)
│   └── src/
│       ├── lib.rs          # Module declarations + command registration
│       ├── config.rs       # Configuration management
│       ├── documents.rs    # Document scanning + frontmatter parsing
│       ├── file_ops.rs     # File CRUD operations
│       ├── tags.rs         # Tag aggregation
│       ├── tree.rs         # Directory tree building
│       ├── typora.rs       # Typora process launching
│       └── errors.rs       # Error types
├── src/                    # Frontend (React + TypeScript)
│   ├── components/         # UI components
│   ├── stores/             # Zustand state management
│   ├── types/              # Type definitions
│   ├── lib/                # Utility functions
│   └── hooks/              # React Hooks
└── package.json
```

### Version Management

`package.json` is the single source of truth for the version number. A sync script propagates it to all config files:

```bash
npm run sync-version                          # Sync current version
npm version patch && npm run sync-version     # 0.3.0 → 0.3.1
npm version minor && npm run sync-version     # 0.3.0 → 0.4.0
```

Sync targets: `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `src/lib/constants.ts`

## License

[MIT](LICENSE)
