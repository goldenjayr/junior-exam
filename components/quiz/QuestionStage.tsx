"use client";
import GlossaryText from "@/components/glossary/GlossaryText";
import type { AnswerValue, QuizQuestion } from "@/lib/quiz/types";
import { TagChips } from "@/components/tags/TagChips";
import { questionTags } from "@/lib/tags";
import { scenarioPart, scenarios } from "@/lib/quiz/scenarios";
import QuizIllustration from "./QuizIllustration";
import QuizPrompt from "./QuizPrompt";
import SingleChoice from "./inputs/SingleChoice";
import MultiChoice from "./inputs/MultiChoice";
import BooleanChoice from "./inputs/BooleanChoice";
import FillInput from "./inputs/FillInput";
import OrderList from "./inputs/OrderList";
import SnippetPick from "./inputs/SnippetPick";
import MatchPairs from "./inputs/MatchPairs";
import HotspotCode from "./inputs/HotspotCode";
import OutputInput from "./inputs/OutputInput";

const difficultyBadge: Record<QuizQuestion["difficulty"], string> = {
  easy: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
  medium: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-300",
  hard: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export default function QuestionStage({
  question,
  index,
  total,
  value,
  onChange,
  disabled,
  showHint,
  tagsVisible,
  session = [],
  bare = false,
}: {
  question: QuizQuestion;
  index: number;
  total: number;
  value: AnswerValue | null;
  onChange: (v: AnswerValue) => void;
  disabled?: boolean;
  showHint?: boolean;
  /** Overrides the user's "show tags" setting (assessments hide tags until answered). */
  tagsVisible?: boolean;
  /** The questions in this run, so a case study can say "part k of n". */
  session?: QuizQuestion[];
  /** Hide the counter and difficulty/topic/type chips, for a lone question embedded in a page. */
  bare?: boolean;
}) {
  const part = scenarioPart(question, session);
  return (
    <div className="animate-fade-up rounded-2xl border border-border bg-card p-6 sm:p-8">
      {!bare && <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-widest text-muted-fg">
          Question {index + 1} / {total}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${difficultyBadge[question.difficulty]}`}
        >
          {question.difficulty}
        </span>
        <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-bold capitalize text-subtle">
          {question.topic}
        </span>
        <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-bold uppercase text-muted">
          {question.type}
        </span>
      </div>}
      {!bare && <TagChips tags={questionTags(question)} visible={tagsVisible} reserve className="mb-3" />}
      {question.scenario && scenarios[question.scenario] ? (
        <section aria-label="Case study" className="mb-5 mt-2 border-b border-border pb-4">
          <p className="text-xs font-semibold text-muted-fg">
            Case study{part ? `, part ${part.k} of ${part.n}` : ""}
          </p>
          <h2 className="mt-0.5 text-sm font-bold text-foreground">
            {scenarios[question.scenario].title}
          </h2>
          <p className="mt-1 max-w-[30rem] text-sm leading-relaxed text-foreground [text-wrap:pretty]">
            <GlossaryText text={scenarios[question.scenario].body} />
          </p>
        </section>
      ) : null}
      {question.illustration ? (
        <QuizIllustration illustration={question.illustration} bleed="page" />
      ) : null}
      <QuizPrompt prompt={question.prompt} />
      {showHint && question.hint && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Hint: <GlossaryText text={question.hint} />
        </p>
      )}
      <div className="mt-6">
        {question.type === "single" && (
          <SingleChoice
            options={question.options}
            value={value}
            onChange={onChange}
            disabled={disabled}
          />
        )}
        {question.type === "multi" && (
          <MultiChoice
            options={question.options}
            value={value}
            onChange={onChange}
            disabled={disabled}
          />
        )}
        {question.type === "boolean" && (
          <BooleanChoice value={value} onChange={onChange} disabled={disabled} />
        )}
        {question.type === "fill" && (
          <FillInput
            value={value}
            onChange={onChange}
            disabled={disabled}
            placeholder={question.placeholder}
          />
        )}
        {question.type === "order" && (
          <OrderList
            key={question.id}
            items={question.items}
            correctOrder={question.correctOrder}
            value={value}
            onChange={onChange}
            disabled={disabled}
          />
        )}
        {question.type === "snippet" && (
          <SnippetPick
            snippets={question.snippets}
            value={value}
            onChange={onChange}
            disabled={disabled}
          />
        )}
        {question.type === "match" && (
          <MatchPairs
            left={question.left}
            right={question.right}
            value={value}
            onChange={onChange}
            disabled={disabled}
          />
        )}
        {question.type === "hotspot" && (
          <HotspotCode
            code={question.code}
            regions={question.regions}
            value={value}
            onChange={onChange}
            disabled={disabled}
          />
        )}
        {question.type === "output" && (
          <OutputInput
            code={question.code}
            value={value}
            onChange={onChange}
            disabled={disabled}
          />
        )}
      </div>
    </div>
  );
}
