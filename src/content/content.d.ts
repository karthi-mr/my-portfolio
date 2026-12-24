declare module "*.md" {
  const note: import("../data/NotesData.ts").Note | null;
  export default note;
}
