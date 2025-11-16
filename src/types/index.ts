/**
 * Types for NoteBookPrint plugin
 */

export interface JoplinNote {
	id: string;
	title: string;
	body: string;
	parent_id: string;
	updated_time: number;
	created_time: number;
	is_todo: number;
	todo_completed: number;
	[key: string]: any;
}

export interface JoplinFolder {
	id: string;
	title: string;
	parent_id: string;
	children?: JoplinFolder[];
	updated_time: number;
	created_time: number;
	[key: string]: any;
}

export interface NoteWithMetadata {
	note: JoplinNote;
	folderPath: string[];
	level: number;
}

export interface PDFExportOptions {
	landscape?: boolean;
	displayHeaderFooter?: boolean;
	printBackground?: boolean;
	scale?: number;
	pageSize?: string;
	margins?: {
		top?: number;
		bottom?: number;
		left?: number;
		right?: number;
	};
	headerTemplate?: string;
	footerTemplate?: string;
	preferCSSPageSize?: boolean;
}

export interface ExportProgress {
	current: number;
	total: number;
	currentNote: string;
}
