export type GlossaryEntry = {
  slug: string;
  term: string;
  /** Other spellings that should also open this entry (case-insensitive unless the term is an acronym). */
  aliases: string[];
  /** One or two plain sentences: what it is. Shown in the popover. */
  short: string;
  /** Explain it like they have never heard the word. */
  eli5?: string;
  analogy?: string;
  example?: string;
  mistakes?: string[];
  /** Slugs of related entries. */
  related?: string[];
  /** Lessons that teach it, as `track/lesson`. */
  lessons: string[];
  /** Terms underlined automatically in quiz text. Generic English words are left out. */
  autoLink: boolean;
};

export type RichEntry = {
  term: string;
  aliases?: string[];
  short: string;
  eli5: string;
  analogy: string;
  example?: string;
  mistakes?: string[];
  /** Terms (not slugs) of related entries. */
  related?: string[];
};

export type Harvested = { term: string; aliases: string[]; short: string; lessons: string[] };
