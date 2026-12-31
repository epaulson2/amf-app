/**
 * CGTS 2.0 Chapter 1 reader: the generated static bundle built by the private AMF repository's
 * 05-technology/cgts-flipbook/build_reader.py. The bundle (page images, PDFs, HTML, text/link JSON) is curriculum
 * content and is never committed here; the host installs it read-only under /srv/amf-site/content and this app
 * serves it from there. BUILD names the installed version: <AMF reader/tests commit>-<AMF edition commit> (CG2-07.1: CG2-06 content, AMF-BOOK-TYPE-01 v1.1 typography and page flow).
 */
export const FLIPBOOK_BUILD = '7cee42f-96295cb'
/** Earlier editions stay readable (each keeps its own saved positions): CG2-05R at previous/, CG2-06 at cg2-06/, CG2-07 at cg2-07/. */
export const FLIPBOOK_EARLIER_BUILDS: Record<string, string> = { previous: '0263ba5-3ed8392', 'cg2-06': '4f3c9ff-2c7ea77', 'cg2-07': 'bc86df0-bc86df0' }

/** The reader uses relative asset URLs, so it is opened as a file URL (Next.js strips trailing slashes). */
export const FLIPBOOK_PREFIX = '/cgts/chapter-01'
export const FLIPBOOK_HREF = `${FLIPBOOK_PREFIX}/index.html`
export const flipbookBookHref = (book: 'textbook' | 'workbook' | 'discovery', page = 1) => `${FLIPBOOK_HREF}#book=${book}&page=${page}`

export const FLIPBOOK_BOOKS = [
  { id: 'textbook', part: 'Part I', title: 'The Textbook', role: 'Learning', pages: 373, description: 'The complete lesson, musical examples and guided listening.' },
  { id: 'workbook', part: 'Part II', title: 'The Creative Workbook', role: 'Practice', pages: 251, description: 'Exercises, notation, bass experiments and answer maps.' },
  { id: 'discovery', part: 'Part III', title: 'Deeper Exploration', role: 'Discovery · Optional', pages: 147, description: 'Research, musical context and elective compositional explorations.' },
] as const
