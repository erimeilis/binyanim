import { Fragment } from 'react';
import type { VerbView } from '@/src/shared/types';
import HebrewInText from '@/src/client/components/common/HebrewInText';
import { useText } from '@/src/client/lang';
import VerbMeaning from './VerbMeaning';

/** The sentences of a comment, each for a row of its own. */
export const sentences = (comment: string): string[] => comment.split(/(?<=[.!?])\s+/);

/** The opened verb: its name, binyan, meaning and Pealim page, and how it differs from a verb of the same meaning. */
export default function VerbHead({ verb }: { verb: VerbView }) {
  const text = useText();
  return (
    <header className="verb-head">
      <div className="verb-name">
        <h2 className="flex flex-row-reverse flex-wrap items-baseline gap-x-5">
          <span className="text-[2rem] leading-tight" dir="rtl" lang="he">
            {verb.lemma}
          </span>
          <span className="font-medium">{text.binyan[verb.binyan].name}</span>
        </h2>
        <VerbMeaning verb={verb} className="text-muted" />
        <a href={verb.sourceUrl} target="_blank" rel="noopener" className="text-link text-sm text-muted">
          {text.verb.source}
        </a>
      </div>
      {verb.comment && (
        <p className="verb-comment space-y-1 text-muted">
          {sentences(verb.comment).map((sentence, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="block"><HebrewInText text={sentence} /></span>
            </Fragment>
          ))}
        </p>
      )}
    </header>
  );
}
