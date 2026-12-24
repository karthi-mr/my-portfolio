/*
 * Notes are Markdown files in src/content/notes/: add a file and it shows up on the Notes page.
 * The file name is the address (my-first-note.md -> /notes/my-first-note). See README.md for the format.
 */

export type Note = {
  slug: string;
  title: string;
  /** "YYYY-MM-DD" */
  date: string;
  description: string;
  tags: string[];
  /** drafts are shown only while developing (npm run dev) */
  draft: boolean;
  /** reading time */
  minutes: number;
  html: string;
};

const files = import.meta.glob<Note | null>("../content/notes/*.md", { eager: true, import: "default" });

/** newest first */
export const notes: Note[] = Object.values(files)
  .filter((note): note is Note => note !== null)
  .sort((a: Note, b: Note) => b.date.localeCompare(a.date));
