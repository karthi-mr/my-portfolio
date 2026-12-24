import type { ReactElement } from "react";
import { CalendarDays, Clock } from "lucide-react";
import type { Note } from "../data/NotesData.ts";
import { formatDay } from "../utils/DateUtils.ts";

/** date, reading time and tags of a note */
function NoteInfo({ note }: { note: Note }): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs md:text-sm text-subtle">
      {note.draft && <span className="rounded-md bg-amber-300 px-2 py-0.5 font-semibold text-amber-950">Draft</span>}
      <time dateTime={note.date} className="inline-flex items-center gap-1.5">
        <CalendarDays aria-hidden="true" size={14} />
        {formatDay(note.date)}
      </time>
      <span className="inline-flex items-center gap-1.5">
        <Clock aria-hidden="true" size={14} />
        {note.minutes} min read
      </span>
      {note.tags.map((tag: string) => <span key={tag} className="chip">{tag}</span>)}
    </div>
  );
}

export default NoteInfo;
