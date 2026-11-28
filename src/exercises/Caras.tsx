import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SpeakButton } from '../components/SpeakButton';
import { shuffle } from '../lib/random';
import { tone } from '../lib/sound';
import type { TrialProps } from '../lib/types';
import { TimerBar } from './TimerBar';

interface Face {
  /** Key for the spoken description, `exercises.caras.looks.<id>`, used by screen readers and read-aloud. */
  id: string;
  emoji: string;
  woman: boolean;
}

const FACES: Face[] = [
  { id: 'olderWoman', emoji: '👵', woman: true },
  { id: 'darkHairWoman', emoji: '👩', woman: true },
  { id: 'girl', emoji: '👧', woman: true },
  { id: 'redHairWoman', emoji: '👩‍🦰', woman: true },
  { id: 'curlyHairWoman', emoji: '👩‍🦱', woman: true },
  { id: 'whiteHairWoman', emoji: '👩‍🦳', woman: true },
  { id: 'blondWoman', emoji: '👱‍♀️', woman: true },
  { id: 'doctor', emoji: '👩‍⚕️', woman: true },
  { id: 'cookWoman', emoji: '👩‍🍳', woman: true },
  { id: 'olderMan', emoji: '👴', woman: false },
  { id: 'darkHairMan', emoji: '👨', woman: false },
  { id: 'boy', emoji: '👦', woman: false },
  { id: 'beardedMan', emoji: '🧔', woman: false },
  { id: 'redHairMan', emoji: '👨‍🦰', woman: false },
  { id: 'curlyHairMan', emoji: '👨‍🦱', woman: false },
  { id: 'whiteHairMan', emoji: '👨‍🦳', woman: false },
  { id: 'farmer', emoji: '👨‍🌾', woman: false },
  { id: 'cookMan', emoji: '👨‍🍳', woman: false },
];

/** First names to give the faces, from the locale file. Each list needs at least 12 names. */
export interface NamePool {
  women: string[];
  men: string[];
}

const PEOPLE_BY_LEVEL = [2, 3, 4, 5, 6, 7, 8];
export const CARAS_MAX_LEVEL = PEOPLE_BY_LEVEL.length;

const NAMES_TO_CHOOSE_FROM = 4;

/** How long the right answer stays on screen before the next face. Generous on purpose. */
const ANSWER_MS = 1400;

interface Person extends Face {
  name: string;
}

interface Question {
  person: Person;
  options: string[];
}

/** Every face gets a different name. Wrong options match the person's gender, so they can't be ruled out at a glance. */
export function dealPeople(count: number, names: NamePool): { people: Person[]; questions: Question[] } {
  const women = shuffle(names.women);
  const men = shuffle(names.men);
  const people = shuffle(FACES)
    .slice(0, count)
    .map((face) => ({ ...face, name: (face.woman ? women : men).pop()! }));

  const questions = shuffle(people).map((person) => {
    const inRound = people.filter((p) => p.woman === person.woman && p !== person).map((p) => p.name);
    const others = person.woman ? women : men;
    const wrong = [...shuffle(inRound), ...others].slice(0, NAMES_TO_CHOOSE_FROM - 1);
    return { person, options: shuffle([person.name, ...wrong]) };
  });

  return { people, questions };
}

export function Caras({ level, settings, onDone }: TrialProps) {
  const { t } = useTranslation();
  const count = PEOPLE_BY_LEVEL[Math.min(level, CARAS_MAX_LEVEL) - 1];
  const [{ people, questions }] = useState(() =>
    dealPeople(count, {
      women: t('exercises.caras.women', { returnObjects: true }) as string[],
      men: t('exercises.caras.men', { returnObjects: true }) as string[],
    }),
  );
  const look = (p: Person) => t(`exercises.caras.looks.${p.id}`);
  const [phase, setPhase] = useState<'study' | 'recall'>('study');
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [missed, setMissed] = useState<Person[]>([]);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const { person, options } = questions[index];

  function choose(name: string) {
    if (answer !== null) return;
    setAnswer(name);
    const right = name === person.name;
    if (right && settings.sound) tone(660, 200);
    const nextMissed = right ? missed : [...missed, person];
    setMissed(nextMissed);

    timer.current = window.setTimeout(() => {
      if (index + 1 < count) {
        setIndex(index + 1);
        setAnswer(null);
        return;
      }
      const success = nextMissed.length === 0;
      onDone({
        success,
        score: (count - nextMissed.length) / count,
        measure: count,
        reveal: success
          ? undefined
          : t('exercises.caras.reveal', { people: nextMissed.map((p) => `${p.emoji} ${p.name}`).join(', ') }),
      });
    }, ANSWER_MS);
  }

  if (phase === 'study') {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xl font-bold">{t('exercises.caras.study')}</p>
          <SpeakButton text={people.map((p) => `${p.name}, ${look(p)}`).join('. ')} />
        </div>
        <ul className="my-5 space-y-3">
          {people.map((p) => (
            <li key={p.name} className="flex items-center gap-4 rounded-2xl border-2 border-borde bg-white px-4 py-3 text-2xl font-bold">
              <span role="img" aria-label={look(p)} className="text-6xl">
                {p.emoji}
              </span>
              {p.name}
            </li>
          ))}
        </ul>
        {settings.timer && (
          <TimerBar ms={count * 4000 + 3000} label={t('exercises.caras.timeLeft')} onEnd={() => setPhase('recall')} />
        )}
        <button type="button" className="btn-primary mt-2 w-full" onClick={() => setPhase('recall')}>
          {t('exercises.caras.ready')}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-3" aria-live="polite">
        <p className="text-xl font-bold">{t('exercises.caras.whoIs')}</p>
        <p className="text-lg font-bold text-tinta-suave">{t('exercises.caras.progress', { n: index + 1, total: count })}</p>
      </div>
      <p className="my-6 text-center text-[6rem] leading-none">
        <span role="img" aria-label={look(person)}>
          {person.emoji}
        </span>
      </p>
      <div key={index} className="grid grid-cols-2 gap-3">
        {options.map((name) => {
          const isRight = answer !== null && name === person.name;
          const isWrongPick = answer === name && name !== person.name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => choose(name)}
              className={`min-h-[4.5rem] rounded-2xl border-4 p-2 text-xl font-bold ${
                isRight ? 'border-exito bg-exito-claro' : isWrongPick ? 'border-acento bg-acento-claro' : 'border-borde bg-white'
              }`}
            >
              {isRight && <span aria-hidden>✓ </span>}
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
