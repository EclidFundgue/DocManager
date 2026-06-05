# Document Manager

A lightweight Windows document manager for managing Markdown files in a personal document library. Built with Tauri v2 (Rust) + React + TypeScript + Tailwind CSS.

## Features

- **Document Library Management** — Browse, search, and organize your Markdown documents
- **Tag System** — Tag documents using YAML frontmatter and filter by tags
- **File Operations** — Create, rename, copy, move, and delete (recycle bin) files
- **Typora Integration** — Open documents in Typora with double-click or keyboard shortcuts
- **File Tree View** — Navigate your document library with a file manager tree
- **Modern UI** — Dark theme, high information density, responsive design
- **Portable** — All configuration stored locally next to the executable

## Prerequisites

- **Windows 10 or later** (WebView2 is built-in)
- **[Typora](https://typora.io/)** (markdown editor, configured on first run)

## Installation

1. Download the latest `document-manager_*.exe` installer from [Releases](https://github.com/...)
2. Run the installer — no external dependencies required
3. Launch Document Manager from the Start Menu or Desktop shortcut

## First Run Setup

On first launch, you will be prompted to configure:

1. **Typora Executable Path** — The path to `Typora.exe` (e.g., `C:\Program Files\Typora\Typora.exe`)
2. **Document Library Folder** — The root folder containing your Markdown files

These settings are saved and can be changed later via **Settings** (`Ctrl+,`).

---

## Tag System

Document Manager uses **YAML frontmatter** at the beginning of each Markdown file to store tags. This format is compatible with Typora and most other Markdown editors.

### Tag Format

Add a YAML frontmatter block at the very beginning of your `.md` file:

```markdown
---
tags:
  - project-alpha
  - meeting
  - weekly
---

# Meeting Notes — Project Alpha

Content goes here...
```

### Tag Rules

| Rule | Detail |
|------|--------|
| **Location** | YAML frontmatter at the start of the file, between `---` delimiters |
| **Key name** | `tags` (required) |
| **Format** | YAML list (`- tag1`) or inline array (`[tag1, tag2]`) |
| **Characters** | Letters, numbers, hyphens (`-`), underscores (`_`), forward slashes (`/`) |
| **Max length** | 50 characters per tag |
| **Case** | Tags are displayed in original case but matched case-insensitively when filtering |

### Tagging a New Document

When you create a new document in Document Manager (`Ctrl+N`), a minimal frontmatter template is automatically generated:

```markdown
---
tags:
---

# My Document
```

Edit the `tags` field to add your tags using YAML list format, then save. Typora will display the frontmatter in source code mode.

### Filtering by Tags

1. Open Document Manager and load your library
2. In the **Tags** section of the sidebar, click any tag to filter documents
3. Active tag filters appear in the filter bar at the top — click a tag to remove it, or click **Clear all**
4. You can combine multiple tags (documents matching ANY selected tag are shown)

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Open selected document in Typora |
| `F2` | Rename selected document |
| `Delete` | Move selected document to Recycle Bin |
| `Ctrl+N` | Create new Markdown document |
| `Ctrl+Shift+N` | Create new folder |
| `Ctrl+F` | Focus search bar |
| `Escape` | Close dialog / Deselect |
| `Ctrl+,` | Open Settings |

---

## Configuration

Configuration is stored in `config.json` located in the `config/` folder next to the executable.

To use a custom config directory:
1. Set the `DM_CONFIG_DIR` environment variable to your desired path
2. Restart Document Manager

Example:
```cmd
set DM_CONFIG_DIR=D:\MyConfig\doc-manager
```

---

## Development

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://www.rust-lang.org/) (stable toolchain with MSVC)
- [Visual Studio 2022](https://visualstudio.microsoft.com/) (for MSVC build tools)

### Setup

```bash
# Clone the repository
git clone https://github.com/.../document-manager.git
cd document-manager

# Install dependencies
npm install

# Run in development mode (with hot reload)
npm run tauri dev
```

### Build

```bash
# Build release installer
npm run tauri build
```

The output will be in `src-tauri/target/release/bundle/`.

### Project Structure

```
DocumentManager/
├── src-tauri/          # Rust backend (Tauri v2)
│   ├── src/
│   │   ├── lib.rs      # Module declarations + command registration
│   │   ├── config.rs   # Configuration management
│   │   ├── documents.rs # Document scanning + frontmatter parsing
│   │   ├── file_ops.rs # File CRUD operations
│   │   ├── tags.rs     # Tag aggregation
│   │   ├── tree.rs     # Directory tree building
│   │   ├── typora.rs   # Typora process launching
│   │   └── errors.rs   # Error types
│   └── tauri.conf.json
├── src/                # Frontend (React + TypeScript)
│   ├── components/     # UI components
│   ├── stores/         # Zustand state management
│   ├── types/          # TypeScript type definitions
│   ├── lib/            # Utility functions
│   └── hooks/          # Custom React hooks
└── package.json
```

### Version Management

Version is managed with `package.json` as the single source of truth. A sync script propagates it to all config files:

```bash
# Sync the version from package.json to tauri.conf.json and Cargo.toml
npm run sync-version

# When releasing a new version:
npm version patch && npm run sync-version    # 0.2.1 → 0.2.2
npm version minor && npm run sync-version    # 0.2.1 → 0.3.0
```

The script updates:
- `src-tauri/tauri.conf.json` → `version`
- `src-tauri/Cargo.toml` → `version`

## License

MIT
