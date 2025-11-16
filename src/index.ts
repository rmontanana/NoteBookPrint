import joplin from 'api';
import { MenuItemLocation } from 'api/types';
import { printNotebookCommand } from './commands/printNotebook';

joplin.plugins.register({
	onStart: async function() {
		console.info('NoteBookPrint plugin started');

		// Register the export notebook command
		await joplin.commands.register({
			name: 'notePrintExportNotebook',
			label: 'Export Notebook to PDF',
			iconName: 'fas fa-file-pdf',
			execute: async (folderId: string) => {
				console.info('NoteBookPrint: Executing export command with folderId:', folderId);
				await printNotebookCommand(folderId);
			},
		});

		// Add command to folder context menu
		await joplin.views.menuItems.create(
			'printNotebookMenuItem',
			'notePrintExportNotebook',
			MenuItemLocation.FolderContextMenu
		);

		console.info('NoteBookPrint plugin registered successfully');
	},
});
