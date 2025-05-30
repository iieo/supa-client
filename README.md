<div align="center">
  <h1>🚀 Supa Client</h1>
  <p><strong>A Modern Desktop Client for Supabase Storage Management</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Tauri-v2-blue?style=flat-square&logo=tauri" alt="Tauri v2" />
    <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-blue?style=flat-square&logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Rust-2021-orange?style=flat-square&logo=rust" alt="Rust" />
  </p>

  <p>
    <strong>Cross-platform desktop application for managing Supabase storage buckets and files</strong>
  </p>
</div>

## ✨ Features

### 🔗 **Connection Management**
- Save and manage multiple Supabase project connections
- Secure credential storage with encryption
- Quick connection switching between projects
- Connection history and last-used tracking

### 📁 **Storage Browser**
- Browse all storage buckets in your Supabase project
- Navigate folder structures with breadcrumb navigation
- File and folder operations (create, rename, delete)
- Drag & drop file uploads
- Bulk file operations

### 🔍 **File Preview**
- Built-in file preview sidebar
- Support for images, text files, and more
- File metadata and properties display
- Quick copy public URLs

### 🎨 **Modern Interface**
- Clean, intuitive user interface
- Dark/light theme support
- Responsive design optimized for desktop
- Keyboard shortcuts and accessibility features

### 🛡️ **Security & Privacy**
- Local credential storage (no cloud sync)
- Encrypted connection details
- Direct connection to your Supabase instance
- No third-party data collection

## 🚀 Quick Start

### Prerequisites
- **Supabase Project**: You'll need an active Supabase project
- **Project Credentials**: Your project URL and anonymous key

### Installation

#### Download Releases
1. Go to the [Releases page](../../releases)
2. Download the appropriate version for your operating system:
   - **Windows**: `.msi` installer
   - **macOS**: `.dmg` file
   - **Linux**: `.AppImage` or `.deb` package

#### First Run
1. Launch Supa Client
2. Enter your Supabase project credentials:
   - **Project URL**: `https://your-project.supabase.co`
   - **Anonymous Key**: Your project's anon/public key
3. Click "Connect to Supabase"
4. Optionally save the connection for future use

### Usage

#### Connecting to Supabase
1. **New Connection**: Enter your project URL and anonymous key
2. **Saved Connections**: Select from previously saved connections
3. **Connection Management**: Edit, rename, or delete saved connections

#### Managing Storage
1. **Browse Buckets**: View all storage buckets in your project
2. **Navigate Files**: Click folders to navigate, use breadcrumbs to go back
3. **Upload Files**: Drag & drop files or use the upload button
4. **File Operations**: Right-click files for options (download, delete, rename, copy URL)
5. **Create Folders**: Use the "New Folder" button to organize your files

## 🛠️ Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or later)
- [Rust](https://www.rust-lang.org/) (latest stable)
- [pnpm](https://pnpm.io/) package manager

### Setup
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd supa-client
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Run in development mode**
   ```bash
   pnpm run dev
   ```

### Project Structure
```
supa-client/
├── src-next/          # Next.js frontend application
│   ├── app/           # App router pages
│   ├── components/    # React components
│   ├── lib/           # Utility functions
│   ├── hooks/         # Custom React hooks
│   └── db/            # Database schema and functions
├── src-tauri/         # Tauri Rust backend
│   ├── src/           # Rust source code
│   ├── icons/         # Application icons
│   └── capabilities/  # Tauri permissions
└── docs/              # Documentation
```

### Available Scripts
- `pnpm run dev` - Start development server
- `pnpm run tauri build` - Build for production
- `pnpm run lint` - Run ESLint
- `pnpm run next-build` - Build Next.js only

### Building for Production
```bash
pnpm run tauri build
```

This will create platform-specific bundles in `src-tauri/target/release/bundle/`.

## 🏗️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Radix UI** - Component primitives
- **Lucide React** - Icons

### Backend
- **Tauri v2** - Desktop app framework
- **Rust** - Systems programming language
- **Supabase JS** - Supabase client library

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Drizzle ORM** - Database operations
- **pnpm** - Package management

## 🔧 Configuration

### Tauri Configuration
The main Tauri configuration is in `src-tauri/tauri.conf.json`. Key settings include:
- App metadata and bundle information
- Window configuration and permissions
- Plugin configurations for file system, dialog, etc.

### Next.js Configuration
Next.js settings are in `next.config.mjs`, configured for static export to work with Tauri.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

### Development Guidelines
1. Follow the existing code style and conventions
2. Write TypeScript with proper type annotations
3. Use the established component and folder structure
4. Test your changes thoroughly on multiple platforms

### Issue Reporting
When reporting issues, please include:
- Operating system and version
- Application version
- Steps to reproduce the issue
- Expected vs actual behavior

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Supabase](https://supabase.com/) - The open source Firebase alternative
- [Tauri](https://tauri.app/) - Build smaller, faster, and more secure desktop applications
- [Next.js](https://nextjs.org/) - The React framework for production
- [Radix UI](https://www.radix-ui.com/) - Low-level UI primitives

## 📞 Support

If you encounter any issues or have questions:
1. Check the [Issues](../../issues) page for existing solutions
2. Create a new issue with detailed information
3. Refer to the [Supabase Documentation](https://supabase.com/docs) for API-related questions

---

<div align="center">
  <p>Made with ❤️ for the Supabase community</p>
</div>
