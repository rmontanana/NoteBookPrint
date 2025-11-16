import joplin from 'api';

export interface DialogNote {
	id: string;
	title: string;
	body: string;
	path: string;
	created_time: number;
	updated_time: number;
}

export interface OrderDialogOptions {
	notebookName: string;
	notes: DialogNote[];
	defaultFilename: string;
}

export interface OrderDialogResult {
	noteIds: string[];
	filename: string;
}

/**
 * Create and show the order configuration dialog using Joplin's dialog API
 * Returns null if cancelled, or the result if confirmed
 */
export async function createOrderDialog(options: OrderDialogOptions): Promise<OrderDialogResult | null> {
	const { notebookName, notes, defaultFilename } = options;

	// Build the HTML for the dialog
	const html = buildDialogHtml(notebookName, notes, defaultFilename);

	// Create dialog with unique ID to avoid "view already added" error
	const dialogHandle = await joplin.views.dialogs.create(`exportConfigDialog_${Date.now()}`);
	await joplin.views.dialogs.setHtml(dialogHandle, html);
	await joplin.views.dialogs.setButtons(dialogHandle, [
		{
			id: 'cancel',
			title: 'Cancel'
		},
		{
			id: 'ok',
			title: 'Export to PDF'
		}
	]);
	await joplin.views.dialogs.setFitToContent(dialogHandle, false);

	// Add the dialog logic script from external file
	await joplin.views.dialogs.addScript(dialogHandle, 'dialogs/dialogScript.js');

	// Show dialog
	const result = await joplin.views.dialogs.open(dialogHandle);

	// Check if cancelled
	if (result.id === 'cancel') {
		return null;
	}

	// Get form data
	const formData = result.formData?.exportForm;
	if (!formData) {
		return null;
	}

	const filename = formData.filename || defaultFilename;

	// Get sorted note IDs from hidden field (set by JavaScript in dialog)
	let noteIds: string[];
	try {
		noteIds = JSON.parse(formData.sortedNoteIds || '[]');
		// If empty, use original order
		if (noteIds.length === 0) {
			noteIds = notes.map(n => n.id);
		}
	} catch (e) {
		// Fallback to original order if parsing fails
		noteIds = notes.map(n => n.id);
	}

	return {
		noteIds: noteIds,
		filename: filename
	};
}

/**
 * Build the HTML content for the dialog
 */
function buildDialogHtml(notebookName: string, notes: DialogNote[], defaultFilename: string): string {
	const escapeHtml = (text: string) => {
		return text
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#039;');
	};

	// Create notes data without body field to reduce size
	const notesForJs = notes.map(n => ({
		id: n.id,
		title: n.title,
		path: n.path,
		created_time: n.created_time,
		updated_time: n.updated_time
	}));

	// Embed notes data as JSON in a script tag
	const notesJson = JSON.stringify(notesForJs).replace(/</g, '\\u003c');

	return `
<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<style>
		body {
			font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
			padding: 20px;
			margin: 0;
		}

		h2 {
			margin-top: 0;
			font-size: 24px;
		}

		.info-box {
			background-color: #e3f2fd;
			border-left: 4px solid #2196F3;
			padding: 16px;
			border-radius: 4px;
			margin-bottom: 20px;
			color: #400abfff;
		}

		.info-box strong {
			font-size: 16px;
			display: block;
			margin-bottom: 4px;
		}

		.form-group {
			margin-bottom: 20px;
		}

		label {
			display: block;
			margin-bottom: 6px;
			font-weight: 600;
		}

		input[type="text"], select {
			width: 100%;
			padding: 10px;
			border: 1px solid #ccc;
			border-radius: 4px;
			font-size: 14px;
			box-sizing: border-box;
			font-family: inherit;
		}

		.help-text {
			font-size: 13px;
			color: #666;
			margin-top: 4px;
		}

		.notes-preview {
			border: 1px solid #ddd;
			border-radius: 4px;
			max-height: 300px;
			overflow-y: auto;
			background-color: white;
		}

		.section-title {
			font-weight: 600;
			margin-bottom: 10px;
			font-size: 15px;
		}
	</style>
</head>
<body>
	<h2>📄 Configure Notebook Export</h2>

	<div class="info-box">
		<strong>📁 ${escapeHtml(notebookName)}</strong>
		<span>${notes.length} notes will be exported</span>
	</div>

	<!-- Embed notes data as JSON -->
	<script type="application/json" id="notesData">${notesJson}</script>

	<form name="exportForm">
		<div class="form-group">
			<label for="filename">PDF Filename (without extension):</label>
			<input
				type="text"
				name="filename"
				id="filename"
				value="${escapeHtml(defaultFilename)}"
				placeholder="Enter filename for PDF"
			>
			<div class="help-text">This will be the title of the note printed at the top of the PDF</div>
		</div>

		<div class="form-group">
			<label for="sortOrder">Sort Order:</label>
			<select id="sortOrder">
				<option value="current">Current Order (as collected)</option>
				<option value="alpha">Title (A → Z)</option>
				<option value="alpha-desc">Title (Z → A)</option>
				<option value="created">Created Date (Oldest First)</option>
				<option value="created-desc">Created Date (Newest First)</option>
				<option value="modified">Modified Date (Newest First)</option>
				<option value="modified-desc">Modified Date (Oldest First)</option>
				<option value="folder">Folder Path (A → Z)</option>
				<option value="folder-desc">Folder Path (Z → A)</option>
			</select>
			<div class="help-text">Notes will be automatically reordered when you change the sort order</div>
		</div>

		<div class="form-group">
			<div class="section-title">Notes Preview (<span id="noteCount">${notes.length}</span> notes):</div>
			<div class="notes-preview" id="notesPreview"></div>
		</div>

		<!-- Hidden field to store sorted note IDs -->
		<input type="hidden" name="sortedNoteIds" id="sortedNoteIds" value="">
	</form>
</body>
</html>
	`;
}
