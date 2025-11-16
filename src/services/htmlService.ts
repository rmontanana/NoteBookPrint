import joplin from 'api';
import { NoteWithMetadata } from '../types';
import { RenderService } from './renderService';
import * as fs from 'fs';

/**
 * Service for generating HTML from notes
 */
export class HtmlService {
	private renderService: RenderService;

	constructor() {
		this.renderService = new RenderService();
	}
	/**
	 * Generate HTML for all notes
	 */
	async generateHTML(
		notes: NoteWithMetadata[],
		notebookName: string,
		onProgress?: (current: number, total: number, noteTitle: string) => void
	): Promise<string> {
		let htmlContent = this.getHTMLHeader(notebookName);

		for (let i = 0; i < notes.length; i++) {
			const noteData = notes[i];
			const note = noteData.note;

			if (onProgress) {
				onProgress(i + 1, notes.length, note.title);
			}

			// Add note section
			htmlContent += this.generateNoteHTML(noteData);
		}

		htmlContent += this.getHTMLFooter();

		return htmlContent;
	}

	/**
	 * Generate HTML for a single note
	 */
	private generateNoteHTML(noteData: NoteWithMetadata): string {
		const { note, folderPath, level } = noteData;

		// Render markdown to HTML
		const bodyHtml = this.markdownToHtml(note.body);

		// Create breadcrumb
		const breadcrumb = folderPath.join(' > ');

		return `
		<div class="note-container" data-level="${level}">
			<div class="note-breadcrumb">${breadcrumb}</div>
			<h1 class="note-title">${this.escapeHtml(note.title)}</h1>
			<div class="note-meta">
				<span class="note-date">Updated: ${new Date(note.updated_time).toLocaleString()}</span>
			</div>
			<div class="note-body">
				${bodyHtml}
			</div>
			<div class="page-break"></div>
		</div>
		`;
	}

	/**
	 * Convert markdown to HTML using markdown-it with Mermaid support
	 */
	private markdownToHtml(markdown: string): string {
		const rendered = this.renderService.renderMarkdown(markdown);
		return `<div class="markdown-content">${rendered}</div>`;
	}

	/**
	 * Escape HTML special characters
	 */
	private escapeHtml(text: string): string {
		const map: { [key: string]: string } = {
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
			"'": '&#039;'
		};
		return text.replace(/[&<>"']/g, (m) => map[m]);
	}

	/**
	 * Get HTML header with styles
	 */
	private getHTMLHeader(title: string): string {
		return `<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>${this.escapeHtml(title)} - Export</title>
	${this.renderService.getMermaidScript()}
	<style>
		* {
			margin: 0;
			padding: 0;
			box-sizing: border-box;
		}

		body {
			font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
			line-height: 1.6;
			color: #333;
			background: #f5f5f5;
			padding: 20px;
		}

		.container {
			max-width: 900px;
			margin: 0 auto;
			background: white;
			padding: 40px;
			box-shadow: 0 0 10px rgba(0,0,0,0.1);
		}

		.header {
			text-align: center;
			margin-bottom: 40px;
			padding-bottom: 20px;
			border-bottom: 3px solid #007bff;
		}

		.header h1 {
			font-size: 2.5em;
			color: #007bff;
			margin-bottom: 10px;
		}

		.header .export-date {
			color: #666;
			font-style: italic;
		}

		.note-container {
			margin-bottom: 60px;
			padding: 30px;
			border: 1px solid #e0e0e0;
			border-radius: 8px;
			background: #fafafa;
		}

		.note-breadcrumb {
			font-size: 0.85em;
			color: #666;
			margin-bottom: 10px;
			padding: 5px 10px;
			background: #e8f4f8;
			border-left: 3px solid #007bff;
		}

		.note-title {
			font-size: 2em;
			color: #222;
			margin: 15px 0;
			padding-bottom: 10px;
			border-bottom: 2px solid #007bff;
		}

		.note-meta {
			font-size: 0.9em;
			color: #777;
			margin-bottom: 20px;
		}

		.note-body {
			margin-top: 20px;
			line-height: 1.8;
		}

		.markdown-content {
			line-height: 1.8;
		}

		.markdown-content h1 {
			font-size: 1.8em;
			margin: 20px 0 10px 0;
			color: #222;
		}

		.markdown-content h2 {
			font-size: 1.5em;
			margin: 18px 0 8px 0;
			color: #333;
		}

		.markdown-content h3 {
			font-size: 1.3em;
			margin: 16px 0 6px 0;
			color: #444;
		}

		.markdown-content p {
			margin: 10px 0;
		}

		.markdown-content ul, .markdown-content ol {
			margin: 10px 0;
			padding-left: 30px;
		}

		.markdown-content li {
			margin: 5px 0;
		}

		.markdown-content code {
			background: #f4f4f4;
			padding: 2px 6px;
			border-radius: 3px;
			font-family: 'Courier New', monospace;
			font-size: 0.9em;
		}

		.markdown-content pre {
			background: #f8f8f8;
			padding: 15px;
			border-radius: 4px;
			overflow-x: auto;
			border-left: 3px solid #007bff;
		}

		.markdown-content pre code {
			background: none;
			padding: 0;
		}

		.markdown-content blockquote {
			border-left: 4px solid #ddd;
			padding-left: 15px;
			margin: 15px 0;
			color: #666;
			font-style: italic;
		}

		.markdown-content a {
			color: #007bff;
			text-decoration: none;
		}

		.markdown-content a:hover {
			text-decoration: underline;
		}

		.markdown-content img {
			max-width: 100%;
			height: auto;
			margin: 10px 0;
		}

		/* Mermaid diagrams */
		.mermaid {
			margin: 20px 0;
			text-align: center;
		}

		.mermaid svg {
			max-width: 100%;
			height: auto;
		}

		.page-break {
			page-break-after: always;
			height: 1px;
			margin: 40px 0;
		}

		@media print {
			body {
				background: white;
				padding: 0;
			}

			.container {
				box-shadow: none;
				padding: 0;
			}

			.note-container {
				page-break-inside: avoid;
				border: none;
				background: white;
			}

			.page-break {
				page-break-after: always;
			}
		}

		@page {
			margin: 2cm;
		}
	</style>
</head>
<body>
	<div class="container">
		<div class="header">
			<h1>${this.escapeHtml(title)}</h1>
			<p class="export-date">Exported on ${new Date().toLocaleString()}</p>
			<p style="margin-top: 10px; color: #666;">
				<strong>Instructions:</strong> Press Ctrl+P (or Cmd+P on Mac) and select "Save as PDF" to create a PDF file.
			</p>
		</div>
`;
	}

	/**
	 * Get HTML footer
	 */
	private getHTMLFooter(): string {
		return `
	</div>
</body>
</html>`;
	}

	/**
	 * Save HTML to file
	 */
	async saveHTMLToFile(html: string, filePath: string): Promise<void> {
		fs.writeFileSync(filePath, html, 'utf8');
	}
}
