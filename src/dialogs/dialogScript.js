// Dialog script for order configuration
console.log('Dialog script initializing...');

// Load notes data from JSON script tag
const notesDataElement = document.getElementById('notesData');
if (!notesDataElement) {
	console.error('Notes data element not found!');
}
const NOTES_DATA = JSON.parse(notesDataElement.textContent);
console.log('Notes data loaded:', NOTES_DATA.length, 'notes');

let currentNotes = [...NOTES_DATA];

function escapeHtml(text) {
	const div = document.createElement('div');
	div.textContent = text;
	return div.innerHTML;
}

function renderNotes() {
	console.log('Rendering notes:', currentNotes.length);
	const container = document.getElementById('notesPreview');
	if (!container) {
		console.error('notesPreview container not found!');
		return;
	}

	let html = '';
	for (let i = 0; i < currentNotes.length; i++) {
		const note = currentNotes[i];
		html += '<div style="padding: 10px; border-bottom: 1px solid #ddd; display: flex; gap: 10px;">';
		html += '<span style="font-weight: 600; color: #666; min-width: 35px;">' + (i + 1) + '.</span>';
		html += '<div style="flex: 1;">';
		html += '<div style="font-weight: 500; margin-bottom: 2px; color: #1976D2;">' + escapeHtml(note.title) + '</div>';
		html += '<div style="font-size: 12px; color: #999;">' + escapeHtml(note.path) + '</div>';
		html += '</div></div>';
	}

	container.innerHTML = html;

	const noteCountEl = document.getElementById('noteCount');
	if (noteCountEl) {
		noteCountEl.textContent = currentNotes.length;
	}
	console.log('Render complete');
}

function updateHiddenField() {
	const noteIds = currentNotes.map(n => n.id);
	const hiddenField = document.getElementById('sortedNoteIds');
	if (hiddenField) {
		hiddenField.value = JSON.stringify(noteIds);
		console.log('Hidden field updated with', noteIds.length, 'note IDs');
	}
}

function sortAndRender() {
	console.log('Sorting notes...');
	const sortOrder = document.getElementById('sortOrder').value;
	console.log('Sort order:', sortOrder);

	// Reset to original order first
	currentNotes = [...NOTES_DATA];

	// Sort based on selection
	switch (sortOrder) {
		case 'alpha':
			currentNotes.sort((a, b) => a.title.localeCompare(b.title));
			break;
		case 'alpha-desc':
			currentNotes.sort((a, b) => b.title.localeCompare(a.title));
			break;
		case 'created':
			currentNotes.sort((a, b) => a.created_time - b.created_time);
			break;
		case 'created-desc':
			currentNotes.sort((a, b) => b.created_time - a.created_time);
			break;
		case 'modified':
			currentNotes.sort((a, b) => b.updated_time - a.updated_time);
			break;
		case 'modified-desc':
			currentNotes.sort((a, b) => a.updated_time - b.updated_time);
			break;
		case 'folder':
			currentNotes.sort((a, b) => {
				const pathCompare = a.path.localeCompare(b.path);
				return pathCompare !== 0 ? pathCompare : a.title.localeCompare(b.title);
			});
			break;
		case 'folder-desc':
			currentNotes.sort((a, b) => {
				const pathCompare = b.path.localeCompare(a.path);
				return pathCompare !== 0 ? pathCompare : b.title.localeCompare(a.title);
			});
			break;
		case 'current':
		default:
			// Keep original order
			break;
	}

	renderNotes();
	updateHiddenField();
	console.log('Sort complete');
}

// Initialize
console.log('Initializing dialog...');
renderNotes();
updateHiddenField();

// Auto-sort when selection changes
const sortSelect = document.getElementById('sortOrder');
if (sortSelect) {
	sortSelect.addEventListener('change', sortAndRender);
	console.log('Sort select handler attached');
} else {
	console.error('Sort select not found!');
}

console.log('Initialization complete');
