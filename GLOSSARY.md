# Glossary

Domain terms for this codebase. Architecture reviews use these names for modules.

- **Quiz session**: one sitting of a quiz link, from first answer to submit. Its rules (when an answer counts as given, when it locks, when practice mode grades, how the end result is built) live in `lib/quiz/session.ts`; the quiz page only holds the state.
- **Diagram key**: the name of one teaching diagram, from the list in `lib/quiz/diagram-keys.ts`. Every `diagram` field is typed with it, so a misspelled key fails `npm run check`.
- **Diagram placement**: where a diagram appears: with a question (inline or in `explain-diagrams.ts`), with a lesson (`lib/learn/diagrams.ts` or an explainer step) or with a glossary term (`lib/glossary/diagrams.ts`, falling back to the term's lesson).
- **Quiz topic**: a subject a question belongs to. `quizTopics` in `lib/quiz/types.ts` is the single list; the `QuizTopic` type is derived from it. A learn track named after a topic shares its tag domains.
- **Glossary term**: a word that can be clicked in quiz and lesson text to open a plain explanation. Words on the stoplist in `lib/glossary/index.ts` are never underlined.
