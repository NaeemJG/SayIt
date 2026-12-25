/**
 * Learn to read and write the letters of the language you're learning.
 * The course, the lesson steps and the drawing pads come from Polyoke
 * (app/alphabet/[code].tsx there); this screen is SayIt's own.
 *
 * Every new letter is met, drawn, and asked for right away, then asked again
 * by sound, by ear, in a matching game, inside real words and from memory.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, PAD, R, S, T } from '@/constants/theme';
import { lang } from '@/constants/languages';
import { Alphabet, Letter, Word, alphabetFor, lettersOf } from '@/constants/alphabets';
import { LetterStrokes, otherLetters, strokesFor } from '@/constants/strokes';
import {
  AlphabetStep, buildAlphabetLesson, buildAlphabetPractice, isAlphabetQuestion, requeueAlphabetMiss,
} from '@/lib/alphabetLesson';
import { UNIT, judgeDrawing, toPts } from '@/lib/strokes';
import { canSpeak, speak, stopSpeaking } from '@/lib/speech';
import { confirm } from '@/lib/confirm';
import { useApp } from '@/store/useAppStore';
import { MAX_STRENGTH, STRONG, alphabetProgress, useAlphabetStore } from '@/store/useAlphabetStore';
import { Button, Card, Empty, IconButton, SectionLabel } from '@/components/ui';
import DrawPad from '@/components/alphabet/DrawPad';
import StrokePad, { StrokeHint } from '@/components/alphabet/StrokePad';
import type { Point } from '@/components/alphabet/Ink';

type Phase = 'course' | 'lesson' | 'complete';

const voice = (letter: Letter) => letter.speak ?? letter.g;

/** A size for a letter or a word that fits its box: combining marks take no width. */
function fit(text: string, big: number, word = false) {
  const wide = Array.from(text.replace(/\p{M}/gu, '')).length;
  const scale = word
    ? (wide <= 3 ? 1 : wide <= 5 ? 0.85 : wide <= 8 ? 0.68 : 0.54)
    : (wide <= 2 ? 1 : wide <= 4 ? 0.76 : wide <= 7 ? 0.54 : 0.36);
  const fontSize = Math.round(big * scale);
  return { fontSize, lineHeight: Math.round(fontSize * 1.46) };
}

/** How much must be drawn (in pad widths) before a drawing can be checked */
const ENOUGH_INK = 0.35;

const buzz = (right: boolean) =>
  Haptics.notificationAsync(right ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});

/** The line above each step: what kind of step it is, and what to do. */
function Task({ label, text }: { label: string; text: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={T.label}>{label}</Text>
      <Text style={T.title}>{text}</Text>
    </View>
  );
}

function Hear({ text, code, big }: { text: string; code: string; big?: boolean }) {
  return (
    <Pressable onPress={() => speak(text, code)} accessibilityLabel="Hear it" hitSlop={8}
      style={({ pressed }) => [s.hear, big && s.hearBig, pressed && { opacity: 0.7 }]}>
      <Ionicons name="volume-high" size={big ? 44 : 24} color={C.accent} />
    </Pressable>
  );
}

function Sound({ letter, code }: { letter: Letter; code: string }) {
  return (
    <View style={s.soundRow}>
      <Text style={s.sound}>{letter.say}</Text>
      <Hear text={voice(letter)} code={code} />
    </View>
  );
}

function MeetCard({ letter, code, onNext }: { letter: Letter; code: string; onNext: () => void }) {
  return (
    <View style={s.step}>
      <Task label="A NEW LETTER" text="Listen, and say it out loud" />
      <ScrollView contentContainerStyle={{ gap: S.md }} showsVerticalScrollIndicator={false}>
        <Card style={s.center}>
          <Pressable onPress={() => speak(voice(letter), code)} accessibilityLabel={`Hear ${letter.say}`}>
            <Text style={[s.huge, fit(letter.g, 96)]}>{letter.g}</Text>
          </Pressable>
          <Sound letter={letter} code={code} />
          {letter.tip ? <Text style={[T.body, s.centerText]}>{letter.tip}</Text> : null}
          {letter.forms ? (
            <View style={{ alignItems: 'center', gap: 2, marginTop: S.sm }}>
              <Text style={T.label}>JOINED TO OTHER LETTERS</Text>
              <Text style={{ fontSize: 30, lineHeight: 46, color: C.text }}>{letter.forms}</Text>
            </View>
          ) : null}
        </Card>
        {letter.eg ? <WordRow word={letter.eg} code={code} /> : null}
      </ScrollView>
      <Button label="Continue" onPress={onNext} />
    </View>
  );
}

/** A word with the letter in it: tap to hear it. */
function WordRow({ word, code }: { word: Word; code: string }) {
  return (
    <Pressable onPress={() => speak(word[0], code)} style={({ pressed }) => [s.example, pressed && { opacity: 0.8 }]}>
      <Ionicons name="volume-medium" size={22} color={C.accent} />
      <Text style={{ fontSize: 26, lineHeight: 38, color: C.text }}>{word[0]}</Text>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={T.sub}>{word[1]}</Text>
        <Text style={T.small}>{word[2]}</Text>
      </View>
    </Pressable>
  );
}

function strokeNote(hint: StrokeHint): string {
  if (hint === 'start') return 'Start at the dot';
  if (hint === 'reverse') return 'The other way round';
  if (hint === 'short') return 'Keep going to the end';
  if (hint === 'given') return 'Here it is. On to the next';
  return 'Not quite. Try again';
}

/** Write a letter stroke by stroke: first over its outline, then without it. */
function TraceCard({ letter, code, data, size, onDone }: {
  letter: Letter; code: string; data: LetterStrokes; size: number; onDone: () => void;
}) {
  const total = data.strokes.length;
  const [round, setRound] = useState<1 | 2>(1);
  const [done, setDone] = useState(0);
  const [hint, setHint] = useState<StrokeHint>(null);
  const [play, setPlay] = useState(0);
  const [finished, setFinished] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const roundDone = () => {
    if (round === 2) { setFinished(true); buzz(true); return; }
    timer.current = setTimeout(() => { setRound(2); setDone(0); setHint(null); setPlay(0); }, 900);
  };
  const between = round === 1 && done >= total;
  const good = finished || between;

  return (
    <View style={s.step}>
      <Task label={round === 1 ? 'WRITE IT' : 'ONCE MORE'}
        text={round === 1 ? 'Watch, then write each stroke from its dot' : 'Now without the lines'} />
      <View style={s.drawBody}>
        <Sound letter={letter} code={code} />
        <StrokePad
          key={round} size={size} strokes={data.strokes} rest={data.rest}
          outline={round === 1} demoFirst={round === 1} playKey={play}
          onStep={(count, what) => { setDone(count); setHint(what); }}
          onDone={roundDone}
        />
        <Text style={[s.note, good && { color: C.known }, hint && hint !== 'given' && !good && { color: C.fresh }]}>
          {good ? 'Well done!' : hint ? strokeNote(hint) : `Stroke ${Math.min(done + 1, total)} of ${total}`}
        </Text>
      </View>
      <View style={s.footer}>
        <Button label="Show me" kind="secondary" disabled={finished} onPress={() => setPlay(n => n + 1)} style={{ flex: 1 }} />
        <Button label="Continue" disabled={!finished} onPress={onDone} style={{ flex: 2 }} />
      </View>
    </View>
  );
}

/**
 * Draw a letter. With stroke data and not from memory, this is the stroke-by-stroke
 * card above. From memory the drawing is checked against the real letter; where
 * there is no stroke data (Russian) the learner compares and judges for themself.
 */
function DrawCard({ letter, code, memory, retry, size, onDone }: {
  letter: Letter; code: string; memory: boolean; retry?: boolean; size: number;
  onDone: (right: boolean | null) => void;
}) {
  const data = useMemo(() => strokesFor(code, letter.g), [code, letter.g]);
  const [ink, setInk] = useState(0);
  const [wipe, setWipe] = useState(0);
  const [shown, setShown] = useState<'right' | 'compare' | null>(null);
  const strokes = useRef<Point[][]>([]);
  if (data && !memory) return <TraceCard letter={letter} code={code} data={data} size={size} onDone={() => onDone(null)} />;

  const clear = () => { setWipe(n => n + 1); setInk(0); strokes.current = []; };
  const check = () => {
    if (!data) { setShown('compare'); return; }
    const mine = strokes.current.map(stroke => stroke.map(p => ({ x: (p.x * UNIT) / size, y: (p.y * UNIT) / size })));
    const right = judgeDrawing(mine, data.strokes.map(toPts), otherLetters(code, letter.g));
    if (right) buzz(true);
    setShown(right ? 'right' : 'compare');
  };
  return (
    <View style={s.step}>
      <Task
        label={memory ? (retry ? "LET'S TRY THAT ONE AGAIN" : 'FROM MEMORY') : 'WRITE IT'}
        text={memory ? 'Write the letter for this sound' : 'Draw over the letter with your finger'}
      />
      <View style={s.drawBody}>
        <Sound letter={letter} code={code} />
        {letter.tip && memory ? <Text style={[T.small, s.centerText]}>{letter.tip}</Text> : null}
        <DrawPad
          size={size} guide={letter.g} answer={data?.strokes}
          show={memory ? (shown ? 'over' : 'none') : 'under'}
          onInk={setInk} onStrokes={all => { strokes.current = all; }} clearKey={wipe} locked={!!shown}
        />
        {shown === 'compare' ? <Text style={s.note}>The green letter is the real one. Is yours close?</Text> : null}
        {shown === 'right' ? <Text style={[s.note, { color: C.known }]}>That's it!</Text> : null}
      </View>
      {shown === 'right' ? (
        <Button label="Continue" onPress={() => onDone(true)} />
      ) : shown ? (
        <View style={s.footer}>
          <Button label="Not yet" kind="secondary" onPress={() => onDone(false)} style={{ flex: 1 }} />
          <Button label="I got it" onPress={() => onDone(true)} style={{ flex: 1 }} />
        </View>
      ) : (
        <View style={s.footer}>
          <Button label="Clear" kind="secondary" disabled={ink === 0} onPress={clear} style={{ flex: 1 }} />
          <Button label={memory ? 'Check' : 'Done'} disabled={ink < ENOUGH_INK}
            onPress={() => (memory ? check() : onDone(null))} style={{ flex: 2 }} />
        </View>
      )}
    </View>
  );
}

/** Pair each letter with its sound. A wrong pair shakes off; the game ends when all are paired. */
function MatchCard({ letters, code, onDone }: { letters: Letter[]; code: string; onDone: () => void }) {
  const sounds = useMemo(() => [...letters].sort(() => Math.random() - 0.5), [letters]);
  const [picked, setPicked] = useState<string | null>(null);
  const [paired, setPaired] = useState<string[]>([]);
  const [miss, setMiss] = useState<string | null>(null);
  const all = paired.length === letters.length;

  const pickLetter = (letter: Letter) => { setMiss(null); setPicked(letter.g); speak(voice(letter), code); };
  const pickSound = (letter: Letter) => {
    if (!picked) return;
    if (picked === letter.g) { buzz(true); setPaired(p => [...p, letter.g]); setPicked(null); }
    else { buzz(false); setMiss(letter.g); }
  };
  return (
    <View style={s.step}>
      <Task label="MATCH" text="Tap a letter, then its sound" />
      <View style={s.matchCols}>
        <View style={s.matchCol}>
          {letters.map(letter => {
            const done = paired.includes(letter.g);
            return (
              <Pressable key={letter.g} disabled={done} onPress={() => pickLetter(letter)}
                style={[s.tile, picked === letter.g && s.tileOn, done && s.tileDone]}>
                <Text style={[s.tileLetter, fit(letter.g, 34)]}>{letter.g}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={s.matchCol}>
          {sounds.map(letter => {
            const done = paired.includes(letter.g);
            return (
              <Pressable key={letter.g} disabled={done || !picked} onPress={() => pickSound(letter)}
                style={[s.tile, miss === letter.g && s.tileMiss, done && s.tileDone]}>
                <Text style={s.tileSound} numberOfLines={1}>{letter.say}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Button label="Continue" disabled={!all} onPress={onDone} />
    </View>
  );
}

function Verdict({ right, answer, note, next, onNext }: {
  right: boolean; answer: string; note?: string; next: string; onNext: () => void;
}) {
  return (
    <View style={{ gap: S.md }}>
      <View style={[s.verdict, { borderColor: right ? C.known : C.fresh }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
          <Ionicons name={right ? 'checkmark-circle' : 'close-circle'} size={26} color={right ? C.known : C.fresh} />
          <Text style={T.sub}>{right ? 'Correct!' : 'Not quite.'}</Text>
        </View>
        <Text style={{ fontSize: 22, lineHeight: 34, fontWeight: '700', color: C.text }}>{answer}</Text>
        {note ? <Text style={T.small}>{note}</Text> : null}
      </View>
      <Button label={next} onPress={onNext} />
    </View>
  );
}

function Option({ state, onPress, disabled, wide, children }: {
  state: 'right' | 'wrong' | null; onPress: () => void; disabled: boolean; wide?: boolean; children: React.ReactNode;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled}
      style={({ pressed }) => [
        s.option, wide ? s.optionWide : s.optionHalf,
        state === 'right' && { borderColor: C.known, backgroundColor: C.known + '22' },
        state === 'wrong' && { borderColor: C.fresh, backgroundColor: C.fresh + '22' },
        pressed && { opacity: 0.8 },
      ]}>
      {children}
    </Pressable>
  );
}

export default function AlphabetScreen() {
  const code = useApp(st => st.targetLang);
  const alphabet: Alphabet | null = alphabetFor(code);
  const langs = useAlphabetStore(st => st.langs);
  const progress = alphabetProgress(langs, code);
  const { width, height } = useWindowDimensions();

  const [phase, setPhase] = useState<Phase>('course');
  const [steps, setSteps] = useState<AlphabetStep[]>([]);
  const stepsRef = useRef<AlphabetStep[]>([]);
  const [position, setPosition] = useState(0);
  const [lessonGroup, setLessonGroup] = useState<number | null>(null);
  const [result, setResult] = useState<'right' | 'wrong' | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, wrong: 0 });
  const [hear, setHear] = useState(true);

  useEffect(() => {
    let alive = true;
    canSpeak(code).then(can => { if (alive) setHear(can); });
    return () => { alive = false; stopSpeaking(); };
  }, [code]);

  const all = useMemo(() => (alphabet ? lettersOf(alphabet) : []), [alphabet]);
  const met = all.filter(letter => letter.g in progress.strength);
  const nextGroup = alphabet ? alphabet.groups.findIndex(group => !progress.done.includes(group.id)) : -1;

  const putSteps = (next: AlphabetStep[]) => { stepsRef.current = next; setSteps(next); };

  /** A lesson on one group of letters, or (null) a practice round on the letters met so far. */
  const start = (group: number | null) => {
    if (!alphabet) return;
    const now = alphabetProgress(useAlphabetStore.getState().langs, code);
    // The weakest letters first, with a little chance so two rounds differ
    const known = all
      .filter(letter => letter.g in now.strength)
      .map(letter => ({ letter, rank: now.strength[letter.g] + Math.random() * 0.9 }))
      .sort((a, b) => a.rank - b.rank)
      .map(each => each.letter);
    const built = group === null
      ? buildAlphabetPractice({
        alphabet, letters: known, hear,
        words: alphabet.groups.filter(each => now.done.includes(each.id)).flatMap(each => each.words ?? []),
      })
      : buildAlphabetLesson({ alphabet, group, seen: known, hear });
    if (built.length === 0) return;
    putSteps(built);
    setPosition(0);
    setResult(null);
    setChosen(null);
    setScore({ right: 0, wrong: 0 });
    setLessonGroup(group);
    setPhase('lesson');
  };

  const step = steps[position];

  // Say the letter as its step opens, where hearing it doesn't give the answer away
  useEffect(() => {
    if (phase !== 'lesson') return;
    const now = stepsRef.current[position];
    if (!now) return;
    if (now.kind === 'meet' || now.kind === 'trace' || now.kind === 'letter' || now.kind === 'write') {
      speak(voice(now.letter), code);
    }
  }, [phase, position, code]);

  const finish = () => {
    if (alphabet && lessonGroup !== null) {
      const group = alphabet.groups[lessonGroup];
      useAlphabetStore.getState().finishGroup(code, group.id, group.letters.map(letter => letter.g));
    }
    buzz(true);
    setPhase('complete');
  };

  const advance = () => {
    setResult(null);
    setChosen(null);
    if (position + 1 >= stepsRef.current.length) finish();
    else setPosition(position + 1);
  };

  /** Count an answer. A miss is asked again straight away, and once more at the end if missed twice. */
  const record = (right: boolean) => {
    const now = stepsRef.current[position];
    if (!now || !isAlphabetQuestion(now)) return;
    if (!now.retry && !now.fix) {
      setScore(before => ({ right: before.right + (right ? 1 : 0), wrong: before.wrong + (right ? 0 : 1) }));
      if (now.kind !== 'read') useAlphabetStore.getState().answer(code, now.letter.g, right);
    }
    if (!right) putSteps(requeueAlphabetMiss(stepsRef.current, position));
  };

  const answer = (right: boolean, pick: string) => {
    if (result || !step) return;
    buzz(right);
    record(right);
    setChosen(pick);
    setResult(right ? 'right' : 'wrong');
    if (step.kind === 'read') speak(step.word[0], code);
    else if (step.kind === 'sound' || step.kind === 'letter') speak(voice(step.letter), code);
  };

  const quit = () => {
    if (phase === 'lesson') {
      confirm('Leave this lesson?', "You'll start it from the beginning next time.", 'Leave', () => { stopSpeaking(); setPhase('course'); });
    } else if (phase === 'complete') setPhase('course');
    else router.back();
  };

  const header = (
    <Stack.Screen options={{
      title: phase === 'lesson' ? '' : alphabet?.name ?? 'Letters',
      headerLeft: () => (
        <IconButton icon={phase === 'course' ? 'chevron-back' : 'close'} label={phase === 'lesson' ? 'Leave this lesson' : 'Back'} onPress={quit} />
      ),
      headerRight: () => (phase === 'lesson'
        ? <Text style={s.count}>{Math.min(position + 1, steps.length)} / {steps.length}</Text> : null),
    }} />
  );

  if (!alphabet) {
    return (
      <>
        {header}
        <Empty icon="text-outline" title={`No letter lessons for ${lang(code).name} yet`}
          body="Letter lessons cover Japanese, Korean, Chinese, Thai, Arabic, Hindi, Russian, Vietnamese, Spanish, French, German, Italian and Portuguese." />
      </>
    );
  }

  if (phase === 'complete') {
    const answers = score.right + score.wrong;
    const percent = answers > 0 ? Math.round((score.right / answers) * 100) : 0;
    const group = lessonGroup !== null ? alphabet.groups[lessonGroup] : null;
    return (
      <>
        {header}
        <View style={[s.page, s.center, { flex: 1, justifyContent: 'center' }]}>
          <View style={s.trophy}><Ionicons name={group ? 'ribbon' : 'refresh-circle'} size={56} color={C.gold} /></View>
          <Text style={[T.hero, s.centerText]}>{group ? 'Lesson complete!' : 'Practice done!'}</Text>
          {group ? <Text style={s.learned}>{group.letters.map(letter => letter.g).join('   ')}</Text> : null}
          <Text style={[T.body, s.centerText]}>
            {group
              ? `You learned ${group.letters.length} new letters. They come back in your next lessons until they stay.`
              : 'The letters you missed come back first next time.'}
          </Text>
          {answers > 0 ? (
            <Card style={{ alignItems: 'center', gap: S.sm, alignSelf: 'stretch' }}>
              <Text style={{ fontSize: 40, lineHeight: 48, fontWeight: '800', color: C.known }}>{percent}%</Text>
              <Text style={T.small}>of your answers were right</Text>
            </Card>
          ) : null}
          <View style={{ alignSelf: 'stretch', gap: S.sm }}>
            {nextGroup >= 0 ? <Button label="Next lesson" icon="arrow-forward" onPress={() => start(nextGroup)} /> : null}
            <Button label="Back to the letters" kind="secondary" onPress={() => setPhase('course')} />
          </View>
        </View>
      </>
    );
  }

  if (phase === 'lesson' && step) {
    // The pad leaves room for the task line, the sound, the note and the buttons on a small phone
    const padSize = Math.round(Math.min(width - PAD * 2, 320, Math.max(200, height - 430)));
    const retry = !!step.retry || !!step.fix;
    const kicker = step.fix ? 'FIX YOUR MISTAKES' : step.retry ? "LET'S TRY THAT ONE AGAIN" : 'YOUR TURN';
    const nextLabel = result === 'wrong' && !retry ? 'Try again' : 'Continue';
    const wrongNote = step.fix ? undefined
      : step.retry ? 'No problem. It comes back at the end of the lesson.' : 'No problem. Try it once more.';
    let card: React.ReactNode = null;

    if (step.kind === 'meet') {
      card = <MeetCard key={position} letter={step.letter} code={code} onNext={advance} />;
    } else if (step.kind === 'trace' || step.kind === 'write') {
      card = (
        <DrawCard key={position} letter={step.letter} code={code} memory={step.kind === 'write'} retry={retry} size={padSize}
          onDone={right => { if (right !== null) record(right); advance(); }} />
      );
    } else if (step.kind === 'match') {
      card = <MatchCard key={position} letters={step.letters} code={code} onDone={advance} />;
    } else if (step.kind === 'sound' || step.kind === 'letter') {
      const letter = step.letter;
      const bySound = step.kind === 'sound';
      const byEar = step.kind === 'letter' && !!step.hear;
      card = (
        <View style={s.step} key={position}>
          <Task label={kicker}
            text={bySound ? 'What sound does this letter make?' : byEar ? 'Tap the letter you hear' : 'Tap the letter that makes this sound'} />
          <ScrollView contentContainerStyle={{ gap: S.md }} showsVerticalScrollIndicator={false}>
            <Card style={s.center}>
              {bySound ? <Text style={[s.huge, fit(letter.g, 96)]}>{letter.g}</Text>
                : byEar ? <Hear text={voice(letter)} code={code} big />
                : (
                  <>
                    <View style={s.soundRow}>
                      <Text style={s.soundHuge}>{letter.say}</Text>
                      <Hear text={voice(letter)} code={code} />
                    </View>
                    {letter.tip ? <Text style={[T.small, s.centerText]}>{letter.tip}</Text> : null}
                  </>
                )}
            </Card>
            <View style={s.options}>
              {step.options.map(option => {
                const state = !result ? null : option === letter ? 'right' : chosen === option.g ? 'wrong' : null;
                return (
                  <Option key={option.g} wide={bySound} state={state} disabled={!!result} onPress={() => answer(option === letter, option.g)}>
                    {bySound ? (
                      <>
                        <Text style={s.optionSound}>{option.say}</Text>
                        {option.tip ? <Text style={[T.small, s.centerText]}>{option.tip}</Text> : null}
                      </>
                    ) : <Text style={[s.optionLetter, fit(option.g, 46)]}>{option.g}</Text>}
                  </Option>
                );
              })}
            </View>
          </ScrollView>
          {result ? (
            <Verdict right={result === 'right'} answer={`${letter.g}  =  ${letter.say}`}
              note={result === 'wrong' ? wrongNote : letter.tip} next={nextLabel} onNext={advance} />
          ) : null}
        </View>
      );
    } else if (step.kind === 'read') {
      const word = step.word;
      card = (
        <View style={s.step} key={position}>
          <Task label={retry ? kicker : 'READ IT'} text="How is this word said?" />
          <ScrollView contentContainerStyle={{ gap: S.md }} showsVerticalScrollIndicator={false}>
            <Card style={s.center}>
              <Text style={[s.huge, fit(word[0], 62, true)]}>{word[0]}</Text>
              {result ? <Text style={T.body}>{word[2]}</Text> : null}
            </Card>
            <View style={s.options}>
              {step.options.map(option => {
                const state = !result ? null : option === word ? 'right' : chosen === option[1] ? 'wrong' : null;
                return (
                  <Option key={option[1]} wide state={state} disabled={!!result} onPress={() => answer(option === word, option[1])}>
                    <Text style={s.optionSound}>{option[1]}</Text>
                  </Option>
                );
              })}
            </View>
          </ScrollView>
          {result ? (
            <Verdict right={result === 'right'} answer={`${word[0]}  =  ${word[1]}`}
              note={result === 'wrong' ? wrongNote : `It means “${word[2]}”.`} next={nextLabel} onNext={advance} />
          ) : null}
        </View>
      );
    }

    return (
      <>
        {header}
        <View style={s.track}><View style={[s.fill, { width: `${(position / Math.max(1, steps.length)) * 100}%` }]} /></View>
        <View style={[s.page, { flex: 1 }]}>{card}</View>
      </>
    );
  }

  // ── The course: every group of letters, in order ──
  const strong = met.filter(letter => (progress.strength[letter.g] ?? 0) >= STRONG).length;
  return (
    <>
      {header}
      <ScrollView contentContainerStyle={[s.page, { paddingBottom: S.xxl * 2 }]}>
        <Card style={{ gap: S.sm }}>
          <Text style={T.body}>{alphabet.about}</Text>
          <View style={s.track2}><View style={[s.fill, { width: `${(met.length / Math.max(1, all.length)) * 100}%` }]} /></View>
          <Text style={T.small}>
            {met.length} of {all.length} letters met{strong > 0 ? ` · ${strong} known well` : ''}
          </Text>
          {nextGroup >= 0
            ? <Button label={progress.done.length === 0 ? 'Start' : 'Next lesson'} icon="play" onPress={() => start(nextGroup)} style={{ marginTop: S.xs }} />
            : <Text style={[T.sub, { color: C.known }]}>You've met every letter.</Text>}
          {met.length >= 2 ? <Button label="Practise the letters I know" kind="secondary" icon="refresh" onPress={() => start(null)} /> : null}
        </Card>

        {alphabet.groups.map((group, index) => {
          const done = progress.done.includes(group.id);
          const open = done || index === nextGroup;
          return (
            <View key={group.id} style={{ gap: S.md }}>
              {group.section ? <SectionLabel>{group.section}</SectionLabel> : null}
              <Pressable disabled={!open} onPress={() => start(index)} accessibilityLabel={`Lesson ${index + 1}`}
                style={({ pressed }) => [s.group, !open && { opacity: 0.5 }, pressed && { backgroundColor: C.cardRaised }]}>
                <View style={s.letters}>
                  {group.letters.map(letter => {
                    const level = progress.strength[letter.g];
                    return (
                      <View key={letter.g} style={s.cell}>
                        <Text style={[s.cellLetter, fit(letter.g, 26)]}>{letter.g}</Text>
                        <Text style={s.cellSay} numberOfLines={1}>{letter.say}</Text>
                        <View style={[s.cellBar, level !== undefined && { backgroundColor: level >= STRONG ? C.known : C.learning, width: 6 + (18 * level) / MAX_STRENGTH }]} />
                      </View>
                    );
                  })}
                </View>
                <Ionicons name={done ? 'checkmark-circle' : open ? 'play-circle' : 'lock-closed'} size={done || open ? 30 : 20}
                  color={done ? C.known : open ? C.accent : C.faint} />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  page: { padding: PAD, gap: S.md },
  step: { flex: 1, gap: S.md },
  center: { alignItems: 'center', gap: S.sm },
  centerText: { textAlign: 'center' },
  count: { color: C.faint, fontSize: 15, fontWeight: '700', marginRight: S.md },
  track: { height: 4, backgroundColor: C.card },
  track2: { height: 6, borderRadius: 3, backgroundColor: C.cardRaised, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: C.accent, borderRadius: 3 },

  huge: { color: C.text, textAlign: 'center' },
  soundRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: S.sm },
  sound: { fontSize: 28, lineHeight: 36, fontWeight: '800', color: C.accent },
  soundHuge: { fontSize: 44, lineHeight: 54, fontWeight: '800', color: C.accent },
  hear: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: C.accentSoft },
  hearBig: { width: 96, height: 96, borderRadius: 48 },
  example: {
    flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.card, borderRadius: R.lg,
    borderWidth: 1, borderColor: C.border, padding: S.lg,
  },

  drawBody: { flex: 1, alignItems: 'center', gap: S.sm },
  note: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: C.textSoft, textAlign: 'center', minHeight: 22 },
  footer: { flexDirection: 'row', gap: S.sm },

  options: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  option: {
    minHeight: 60, borderRadius: R.md, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card,
    alignItems: 'center', justifyContent: 'center', paddingVertical: S.sm, paddingHorizontal: S.md,
  },
  optionWide: { width: '100%' },
  optionHalf: { flexGrow: 1, flexBasis: '45%', minHeight: 84 },
  optionSound: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: C.text },
  optionLetter: { color: C.text, textAlign: 'center' },
  verdict: { borderWidth: 1.5, borderRadius: R.md, backgroundColor: C.card, padding: S.md, gap: S.xs },

  matchCols: { flex: 1, flexDirection: 'row', gap: S.md },
  matchCol: { flex: 1, gap: S.sm },
  tile: {
    minHeight: 64, borderRadius: R.md, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: S.sm,
  },
  tileOn: { borderColor: C.accent, backgroundColor: C.accentSoft },
  tileMiss: { borderColor: C.fresh, backgroundColor: C.fresh + '22' },
  tileDone: { borderColor: C.known, backgroundColor: C.known + '22', opacity: 0.6 },
  tileLetter: { color: C.text, textAlign: 'center' },
  tileSound: { fontSize: 19, fontWeight: '700', color: C.text },

  trophy: {
    width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.gold + '22', borderWidth: 1, borderColor: C.gold + '66',
  },
  learned: { fontSize: 30, lineHeight: 46, color: C.text, textAlign: 'center' },

  group: {
    flexDirection: 'row', alignItems: 'center', gap: S.sm, backgroundColor: C.card, borderRadius: R.lg,
    borderWidth: 1, borderColor: C.border, paddingVertical: S.md, paddingLeft: S.md, paddingRight: S.md,
  },
  letters: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: S.xs },
  cell: { width: 50, alignItems: 'center', gap: 1, paddingVertical: 2 },
  cellLetter: { color: C.text, textAlign: 'center' },
  cellSay: { fontSize: 12, lineHeight: 15, color: C.textSoft },
  cellBar: { height: 3, width: 6, borderRadius: 2, backgroundColor: C.cardRaised },
});
