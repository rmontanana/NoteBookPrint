import joplin from 'api';
import { NotebookService } from '../services/notebookService';
import { createOrderDialog } from '../dialogs/orderDialogService';

/**
 * Main command to export a notebook to PDF using Joplin's native exportPdf command
 * Shows a dialog to configure note order and filename before export
 */
export async function printNotebookCommand(folderId: string): Promise<void> {
	const notebookService = new NotebookService();
	let tempNoteId: string | null = null;

	try {
		// Get folder name
		const folderName = await notebookService.getFolderName(folderId);
		console.info(`Starting export of notebook: ${folderName}`);

		// Get all notes recursively
		console.info('Collecting notes...');
		const notesData = await notebookService.getAllNotesRecursively(folderId);

		if (notesData.length === 0) {
			await joplin.views.dialogs.showMessageBox(
				'No notes found in this notebook.'
			);
			return;
		}

		console.info(`Found ${notesData.length} notes to export`);

		// Prepare notes data for dialog
		const dialogNotes = notesData.map(noteData => ({
			id: noteData.note.id,
			title: noteData.note.title,
			body: noteData.note.body,
			path: noteData.folderPath.join(' > '),
			created_time: noteData.note.created_time,
			updated_time: noteData.note.updated_time
		}));

		// Show order configuration dialog
		const dialogResult = await createOrderDialog({
			notebookName: folderName,
			notes: dialogNotes,
			defaultFilename: `${folderName.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')}_export`
		});

		// Check if user cancelled
		if (!dialogResult) {
			console.info('Export cancelled by user');
			return;
		}

		const { noteIds, filename } = dialogResult;
		console.info(`Received order for ${noteIds.length} notes, filename: ${filename}`);

		// Reorder notes based on user selection
		const noteMap = new Map(dialogNotes.map(n => [n.id, n]));
		const orderedNotes = noteIds.map((id: string) => noteMap.get(id)).filter(Boolean);

		// Create temporary note content by combining all notes in the selected order
		console.info('Creating temporary combined note...');
		let combinedContent = `# ${folderName} - Complete Export\n\n`;
		combinedContent += `*This is a combined export of ${orderedNotes.length} notes from the "${folderName}" notebook.*\n\n`;
		combinedContent += `---\n\n`;

		for (let i = 0; i < orderedNotes.length; i++) {
			const note = orderedNotes[i];
			console.info(`Adding note ${i + 1}/${orderedNotes.length}: ${note.title}`);

			// Add note breadcrumb as a comment
			combinedContent += `<!-- ${note.path} -->\n\n`;

			// Add note title as a heading
			combinedContent += `# ${note.title}\n\n`;

			// Add note content
			combinedContent += note.body;

			// Add page break after each note (except the last one)
			// Using HTML div with page-break-after style
			if (i < orderedNotes.length - 1) {
				combinedContent += `\n\n<div style="page-break-after: always;"></div>\n\n`;
			}
		}

		// Create a temporary note in the selected notebook (not root)
		console.info('Creating temporary note in the selected notebook...');
		const tempNote = await joplin.data.post(['notes'], null, {
			// title: `📄 TEMP_EXPORT_${filename}_${Date.now()}`,
			title: `📄 ${filename}`,
			body: combinedContent,
			parent_id: folderId, // Create in the selected notebook, not root
			is_todo: 0
		});

		tempNoteId = tempNote.id;
		console.info(`Temporary note created with ID: ${tempNoteId}`);

		// Select the temporary note to make it active
		await joplin.commands.execute('openNote', tempNoteId);

		// Wait a moment for the note to be fully loaded and rendered
		await new Promise(resolve => setTimeout(resolve, 1000));

		// Show info message before export
		// await joplin.views.dialogs.showMessageBox(
		// 	`Ready to export ${orderedNotes.length} notes from "${folderName}"!\n\n` +
		// 	`Filename suggestion: ${filename}.pdf\n\n` +
		// 	`A temporary combined note has been created.\n` +
		// 	`Click OK, then you'll be prompted to save the PDF file.\n\n` +
		// 	`The temporary note will be deleted automatically after export.`
		// );

		// Call Joplin's native exportPdf command
		// This will open a save dialog for the user to choose location and filename
		console.info('Calling exportPdf command...');
		await joplin.commands.execute('exportPdf');

		// Wait a moment to ensure the export dialog has appeared
		await new Promise(resolve => setTimeout(resolve, 500));

		// Show cleanup message
		// await joplin.views.dialogs.showMessageBox(
		// 	`✅ Export initiated!\n\n` +
		// 	`After you save the PDF, the temporary note will be deleted automatically.\n\n` +
		// 	`Click OK to clean up.`
		// );

	} catch (error) {
		console.error('Error exporting notebook:', error);

		await joplin.views.dialogs.showMessageBox(
			`Error exporting notebook:\n\n${error.message}\n\nPlease check the console for more details.`
		);
	} finally {
		// Clean up: Delete the temporary note
		if (tempNoteId) {
			try {
				console.info(`Deleting temporary note: ${tempNoteId}`);
				await joplin.data.delete(['notes', tempNoteId]);
				console.info('Temporary note deleted successfully');
			} catch (deleteError) {
				console.error('Error deleting temporary note:', deleteError);
				await joplin.views.dialogs.showMessageBox(
					`Warning: Could not delete temporary note.\n\n` +
					`Please manually delete the note with ID: ${tempNoteId}`
				);
			}
		}
	}
}
