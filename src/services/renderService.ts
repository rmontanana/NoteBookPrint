const MarkdownIt = require('markdown-it');

/**
 * Service for rendering markdown with Mermaid support
 */
export class RenderService {
	private md: any;

	constructor() {
		// Initialize markdown-it with HTML enabled
		this.md = new MarkdownIt({
			html: true,
			linkify: true,
			typographer: true,
			breaks: true
		});

		// Add Mermaid support
		this.setupMermaidSupport();
	}

	/**
	 * Setup Mermaid diagram support in markdown-it
	 */
	private setupMermaidSupport(): void {
		const defaultFence = this.md.renderer.rules.fence;

		this.md.renderer.rules.fence = (tokens, idx, options, env, slf) => {
			const token = tokens[idx];
			const info = token.info ? token.info.trim() : '';
			const lang = info.split(/\s+/g)[0];

			if (lang === 'mermaid') {
				const code = token.content.trim();
				// Generate unique ID for each diagram
				const diagramId = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
				return `<div class="mermaid" id="${diagramId}">${this.escapeHtml(code)}</div>`;
			}

			// Use default fence renderer for other code blocks
			if (defaultFence) {
				return defaultFence(tokens, idx, options, env, slf);
			}

			return '';
		};
	}

	/**
	 * Render markdown to HTML
	 */
	renderMarkdown(markdown: string): string {
		return this.md.render(markdown);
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
	 * Get Mermaid initialization script
	 */
	getMermaidScript(): string {
		return `
		<script type="module">
			import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';
			mermaid.initialize({
				startOnLoad: true,
				theme: 'default',
				securityLevel: 'loose'
			});
		</script>
		`;
	}
}
