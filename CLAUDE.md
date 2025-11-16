# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NoteBookPrint is a Joplin plugin that enables printing an entire notebook with rendered Mermaid graphics. The plugin is built using the Joplin Plugin Framework with TypeScript and Webpack.

## Build Commands

### Primary Commands
- `npm run dist` - Build the plugin and create the distributable .jpl archive
  - Compiles TypeScript source from `/src` to `/dist`
  - Creates `/publish/45a7120e-973d-4eb9-ab07-aec5a992e739.jpl` archive
  - Generates plugin manifest with hash and git info
  - This is the main command to use during development

- `npm run updateVersion` - Bump the patch version number
  - Updates both `package.json` and `src/manifest.json` in sync
  - Example: 1.0.0 → 1.0.1

- `npm run update` - Update the plugin framework to the latest version
  - Merges changes to package.json and .gitignore (doesn't overwrite)
  - Preserves `/src` and README.md
  - **Warning**: Overwrites `webpack.config.js` - keep customizations in separate files

### Build Process Details
The build runs in three sequential webpack steps:
1. **buildMain**: Compiles `src/index.ts` and copies assets from `/src` to `/dist`
2. **buildExtraScripts**: Compiles additional scripts defined in `plugin.config.json` (currently empty)
3. **createArchive**: Creates the .jpl plugin archive and manifest JSON

## Architecture

### Entry Point
- **src/index.ts**: Main plugin entry point using `joplin.plugins.register()`
  - Contains the `onStart` lifecycle hook
  - This is where plugin initialization and registration occurs

### Plugin Configuration
- **src/manifest.json**: Plugin metadata and configuration
  - ID: `45a7120e-973d-4eb9-ab07-aec5a992e739`
  - Minimum Joplin version: 3.5
  - Contains plugin name, description, author, and repository information

- **plugin.config.json**: Build configuration
  - `extraScripts` array for additional scripts requiring compilation
  - Used for content scripts, webview scripts, or any TypeScript files beyond index.ts

### API Access
- **api/** directory: TypeScript definitions for Joplin Plugin API
  - Import via `import joplin from 'api'` (webpack alias configured)
  - Provides typed interfaces for Joplin's plugin system including:
    - Data operations (notes, notebooks, tags)
    - UI components (panels, dialogs, menus, toolbar buttons)
    - Content scripts and workspace interactions
    - Commands, settings, and filters

### Build Output
- **dist/**: Compiled JavaScript and assets (git-ignored)
- **publish/**: Final plugin archive and manifest (git-ignored)
  - `.jpl` file: Tarball containing the compiled plugin
  - `.json` file: Manifest with SHA-256 hash and git commit info

## Development Workflow

### Working with External Scripts
If you need to add content scripts or webview scripts:
1. Create the script file in `/src` (e.g., `src/webviews/myScript.ts`)
2. Add the relative path to `extraScripts` in `plugin.config.json`: `"webviews/myScript.ts"`
3. Reference the compiled script in code as `"webviews/myScript.js"` (always .js extension)

### TypeScript Configuration
- Target: ES2015
- Module: CommonJS
- Output: `dist/`
- Supports JSX (React) for UI components
- Node built-in modules are marked as external (not polyfilled) since plugins run in Electron

### Publishing Requirements
To publish to the Joplin plugin repository:
- Package name must start with `joplin-plugin-` (currently: `joplin-plugin-notebookprint`)
- Keywords must include `joplin-plugin`
- Run `npm publish` to publish to npmjs.com
- Joplin's automated script will pick up the plugin if conditions are met

## Plugin-Specific Notes

The plugin's purpose is to print entire notebooks with Mermaid diagram rendering. When implementing features:
- Use the Joplin Data API for accessing notebook and note content
- Leverage the workspace API to get current notebook context
- For Mermaid rendering, you may need to use content scripts or webviews
- Consider using the imaging API if graphics need processing

## Resources

- [Joplin Plugin API Documentation](https://joplinapp.org/api/references/plugin_api/classes/joplin.html)
- [Joplin Data API](https://joplinapp.org/help/api/references/rest_api)
- [Plugin Manifest Reference](https://joplinapp.org/api/references/plugin_manifest/)
- [Support Forum](https://discourse.joplinapp.org/)
- [Discord](https://discord.gg/VSj7AFHvpq)
