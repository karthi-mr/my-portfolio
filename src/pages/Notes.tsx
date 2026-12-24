import type { ReactElement } from "react";
import { ArrowRight, PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import NoteInfo from "../components/NoteInfo.tsx";
import { colorCard } from "../utils/palette.ts";
import SectionHeader from "../components/SectionHeader.tsx";
import { type Note, notes } from "../data/NotesData.ts";

function Notes(): ReactElement {
  return (
    <section className="grow flex flex-col gap-10">
      <SectionHeader title="Notes" subtitle="Short write-ups on data science, AI/ML and building software" />

      {notes.length > 0 ? (
        <ul className="grid w-full gap-5">
          {notes.map((note: Note, index: number) => (
            <li key={note.slug}>
              <Link to={`/notes/${note.slug}`} className={`${colorCard(index)} group rounded-[1.375rem] card-hover flex flex-col gap-3 p-6 md:p-10`}>
                <NoteInfo note={note} />
                <h2 className="font-display max-w-[22em] text-2xl md:text-4xl font-bold leading-[1.1] tracking-[-0.03em]">{note.title}</h2>
                <p className="max-w-[44em] md:text-lg text-muted">{note.description}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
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
