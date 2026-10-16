import sourcePages from "@/data/source-pages.json";
import faculty from "@/data/faculty.json";

export type SourcePage = (typeof sourcePages)[number];
export type FacultyMember = (typeof faculty)[number];
export const SOURCE_PAGES = sourcePages;
export const FACULTY = faculty;
