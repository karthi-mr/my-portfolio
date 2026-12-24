import { type ReactElement, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import NoteInfo from "../components/NoteInfo.tsx";
import { type Note, notes } from "../data/NotesData.ts";
import { applyPageMeta, noteMeta } from "../utils/PageMeta.ts";
import NotFound from "./NotFound.tsx";

function NotePage(): ReactElement {
  const { slug } = useParams();
  const note: Note | undefined = notes.find((item: Note) => item.slug === slug);

  useEffect(() => {
    applyPageMeta(note ? noteMeta(note) : null);
  }, [note]);

  if (!note) return <NotFound />;

  return (
    <article className="mx-auto w-full max-w-3xl">
      <Link to="/notes" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg transition-colors">
        <ArrowLeft aria-hidden="true" size={16} />
        All notes
      </Link>
      <header className="mt-6 flex flex-col gap-4 border-b border-line pb-8">
        <h1 className="font-display text-3xl md:text-5xl font-extrabold leading-tight tracking-tight text-balance">{note.title}</h1>
        <p className="text-base md:text-lg text-muted">{note.description}</p>
        <NoteInfo note={note} />
      </header>
      {/* the HTML is made by the build from this repository's own Markdown files */}
      <div className="note-body mt-8" dangerouslySetInnerHTML={{ __html: note.html }} />
    </article>
  );
}

export default NotePage;
