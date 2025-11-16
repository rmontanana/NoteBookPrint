import joplin from 'api';
import { JoplinFolder, JoplinNote, NoteWithMetadata } from '../types';

/**
 * Service for collecting notebooks and notes recursively
 */
export class NotebookService {
	/**
	 * Get all notes from a folder and its subfolders recursively
	 */
	async getAllNotesRecursively(folderId: string): Promise<NoteWithMetadata[]> {
		const allNotes: NoteWithMetadata[] = [];
		const folderPath: string[] = [];

		await this.collectNotesFromFolder(folderId, folderPath, allNotes, 0);

		return allNotes;
	}

	/**
	 * Recursively collect notes from a folder and its children
	 */
	private async collectNotesFromFolder(
		folderId: string,
		folderPath: string[],
		allNotes: NoteWithMetadata[],
		level: number
	): Promise<void> {
		try {
			// Get folder information
			const folder: JoplinFolder = await joplin.data.get(['folders', folderId], {
				fields: ['id', 'title', 'parent_id']
			});

			if (!folder || !folder.id) {
				console.error(`Failed to get folder with ID: ${folderId}`);
				return;
			}

			const currentPath = [...folderPath, folder.title];

		// Get all notes in this folder
		let page = 1;
		let hasMore = true;

		while (hasMore) {
			const notesResponse = await joplin.data.get(['folders', folderId, 'notes'], {
				fields: ['id', 'title', 'body', 'parent_id', 'updated_time', 'created_time', 'is_todo', 'todo_completed'],
				// order_by: 'title',
				// order_dir: 'ASC',
				limit: 100,
				page: page
			});

			if (notesResponse.items && notesResponse.items.length > 0) {
				for (const note of notesResponse.items) {
					allNotes.push({
						note: note,
						folderPath: currentPath,
						level: level
					});
				}
			}

			hasMore = notesResponse.has_more;
			page++;
		}

		// Get all subfolders
		const foldersResponse = await joplin.data.get(['folders'], {
			fields: ['id', 'title', 'parent_id']
		});

		// Filter subfolders (children of current folder)
		const subfolders = foldersResponse.items.filter((f: JoplinFolder) => f.parent_id === folderId);

			// Recursively process subfolders
			for (const subfolder of subfolders) {
				await this.collectNotesFromFolder(subfolder.id, currentPath, allNotes, level + 1);
			}
		} catch (error) {
			console.error(`Error collecting notes from folder ${folderId}:`, error);
			throw error;
		}
	}

	/**
	 * Get folder name by ID
	 */
	async getFolderName(folderId: string): Promise<string> {
		const folder = await joplin.data.get(['folders', folderId], {
			fields: ['title']
		});
		return folder.title;
	}

	/**
	 * Get total count of notes that will be exported
	 */
	async getNotesCount(folderId: string): Promise<number> {
		const notes = await this.getAllNotesRecursively(folderId);
		return notes.length;
	}
}
