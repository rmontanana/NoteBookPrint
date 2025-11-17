[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/rmontanana/NoteBookPrint)
# NoteBookPrint - Joplin Plugin

Export entire notebooks (folders) to a single PDF file using Joplin's native PDF export functionality.

## Features

- **Native PDF export**: Uses Joplin's built-in PDF export (no external dependencies)
- **Export complete notebooks**: Export a notebook and all its sub-notebooks to a single PDF
- **Recursive export**: Automatically includes all sub-notebooks and their notes
- **Context menu integration**: Right-click on any notebook to export it
- **Page breaks**: Each note starts on a new page in the PDF
- **Full Mermaid support**: All Mermaid diagrams are rendered correctly
- **Markdown rendering**: Complete markdown rendering with headers, lists, tables, code blocks, etc.
- **User-controlled output**: Choose your own filename and location for the PDF
- **Automatic cleanup**: Temporary note is automatically deleted after export

## Installation

1. Download the latest `.jpl` file from the `publish` directory
2. In Joplin, go to **Tools > Options > Plugins**
3. Click **Install plugin** and select the downloaded `.jpl` file
4. Restart Joplin to activate the plugin

## Usage

1. Right-click on any notebook (folder) in the sidebar
2. Select **"Export Notebook to PDF"** from the context menu
3. Read the information dialog and click OK
4. Choose the filename and location in the save dialog
5. Wait for the PDF to be generated
6. The temporary note will be automatically deleted

## How it works

The plugin uses an intelligent approach to export entire notebooks:

1. Collects all notes recursively from the selected notebook and its sub-notebooks
2. Creates a temporary note that combines all the notes' content
3. Adds `<div style="page-break-after: always;"></div>` between notes for page breaks
4. Opens this temporary note and calls Joplin's native `exportPdf` command
5. You choose where to save the PDF file
6. Automatically deletes the temporary note after export

This approach has several advantages:
- ✅ Uses Joplin's native PDF rendering engine (same quality as exporting individual notes)
- ✅ All Mermaid diagrams are rendered correctly
- ✅ No external dependencies or large downloads
- ✅ Works with Joplin's existing print CSS and styling
- ✅ Compatible with all platforms (Windows, macOS, Linux)

## Features in Detail

### Markdown Rendering
- Full markdown rendering using Joplin's native renderer
- Headers, lists, tables, code blocks
- Bold, italic, links, images
- Block quotes and inline code

### Mermaid Diagrams
- **Full Mermaid support**: All diagrams are rendered correctly in the PDF
- Flowcharts, sequence diagrams, class diagrams, Gantt charts, etc.
- Uses Joplin's native Mermaid rendering
- High-quality output

### PDF Generation
- Uses Joplin's native PDF export (Electron's printToPDF)
- Preserves all formatting, styles, and diagrams
- Standard PDF format compatible with all readers
- Each note starts on a new page (page break styling)
- User controls filename and save location

## Requirements

- **Joplin**: Version 2.8 or higher
- No additional dependencies required!

## Limitations

- The temporary note is visible briefly during the export process (it's automatically deleted afterward)
- Large notebooks may take a moment to combine and render
- Resource images (attachments) follow Joplin's standard PDF export behavior

## Development

For information on how to build or publish the plugin, please see [GENERATOR_DOC.md](./GENERATOR_DOC.md)

### Building

```bash
npm install
npm run dist
```

The plugin will be available in the `publish` directory.

## License

MIT

## Author

Ricardo Montañana Gómez & Claude Code
