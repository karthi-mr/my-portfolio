import type { ReactElement } from "react";
import { ArrowRight, PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import NoteInfo from "../components/NoteInfo.tsx";
import SectionHeader from "../components/SectionHeader.tsx";
import { type Note, notes } from "../data/NotesData.ts";

function Notes(): ReactElement {
  return (
    <section className="grow flex flex-col gap-10">
      <SectionHeader title="Notes" subtitle="Short write-ups on data science, AI/ML and building software" />

      {notes.length > 0 ? (
        <ul className="mx-auto grid w-full max-w-3xl gap-5">
          {notes.map((note: Note) => (
            <li key={note.slug}>
              <Link to={`/notes/${note.slug}`} className="group glass card-hover flex flex-col gap-3 p-5 md:p-7">
                <NoteInfo note={note} />
                <h2 className="font-display text-xl md:text-2xl font-bold leading-snug tracking-tight">{note.title}</h2>
                <p className="text-sm md:text-base text-muted">{note.description}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                  Read
                  <ArrowRight aria-hidden="true" size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted">
          <PenLine aria-hidden="true" size={40} className="text-subtle" />
          <p>No notes yet. The first one is on its way.</p>
        </div>
      )}
    </section>
  );
}

export default Notes;
