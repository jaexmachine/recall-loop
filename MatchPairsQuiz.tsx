import React, { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import type { ImportedFlashcard } from './quizImport';

export type PairReference = {
  passage: string;
  sourceLabel?: string;
  sourceFileId?: string;
  overlap: number;
  manual?: boolean;
};

type Props = {
  rounds: ImportedFlashcard[][];
  findReference: (card: ImportedFlashcard) => PairReference | null;
  onOpenReference: (reference: PairReference) => void;
  onRoundChange: (roundIndex: number) => void;
  onSubmitRound: (cards: ImportedFlashcard[], selections: Record<number, string>) => void;
};

const palette = {
  ink: '#eef4f0',
  muted: '#aab8b2',
  line: 'rgba(180,205,194,0.2)',
  panel: 'rgba(255,255,255,0.045)',
  green: '#8ce0ae',
  yellow: '#ffe58b',
  red: '#f0a38d',
};

function shuffled(values: string[]) {
  const copy = [...values];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

export function MatchPairsQuiz({ rounds, findReference, onOpenReference, onRoundChange, onSubmitRound }: Props) {
  const { width } = useWindowDimensions();
  const compact = width < 600;
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectionsByRound, setSelectionsByRound] = useState<Record<number, Record<number, string>>>({});
  const [submittedRounds, setSubmittedRounds] = useState<Record<number, boolean>>({});
  const [openRow, setOpenRow] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [optionsByRound] = useState(() => rounds.map((round) => shuffled([...new Set(round.map((card) => card.back.trim()).filter(Boolean))])));

  const cards = rounds[roundIndex] || [];
  const options = optionsByRound[roundIndex] || [];
  const selections = selectionsByRound[roundIndex] || {};
  const submitted = submittedRounds[roundIndex] === true;
  const matchedCount = cards.filter((card, index) => selections[index] === card.back.trim()).length;
  const allAnswered = cards.every((_, index) => !!selections[index]);

  const selectAnswer = (rowIndex: number, value: string) => {
    setSelectionsByRound((previous) => ({
      ...previous,
      [roundIndex]: { ...(previous[roundIndex] || {}), [rowIndex]: value },
    }));
    setOpenRow(null);
    setNotice('');
  };

  const submit = () => {
    if (submitted) return;
    if (!allAnswered) {
      setNotice('Choose a match for each prompt first.');
      return;
    }
    setSubmittedRounds((previous) => ({ ...previous, [roundIndex]: true }));
    setNotice('');
    onSubmitRound(cards, selections);
  };

  const changeRound = (nextIndex: number) => {
    setRoundIndex(nextIndex);
    onRoundChange(nextIndex);
    setOpenRow(null);
    setNotice('');
  };

  if (!cards.length) return null;

  return <View style={{ gap: 14 }}>
    <View style={{ gap: 6 }}>
      <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '900', letterSpacing: 1.1 }}>SET {roundIndex + 1} OF {rounds.length} · MATCH THE PAIRS</Text>
      <Text style={{ color: palette.ink, fontSize: 20, lineHeight: 28, fontWeight: '800' }}>Match each prompt with its meaning.</Text>
      <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 19 }}>Choose one answer in every row, then check your matches.</Text>
    </View>

    {!compact && <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: palette.line, paddingHorizontal: 12, paddingBottom: 8 }}>
      <Text style={{ flex: 1, color: palette.muted, fontSize: 11, fontWeight: '800' }}>PROMPT / SLOT</Text>
      <Text style={{ flex: 1, color: palette.muted, fontSize: 11, fontWeight: '800' }}>MATCHED VALUE</Text>
    </View>}

    {cards.map((card, rowIndex) => {
      const selected = selections[rowIndex] || '';
      const isCorrect = selected === card.back.trim();
      const reference = submitted && !isCorrect ? findReference(card) : null;
      const tone = submitted ? (isCorrect ? palette.green : palette.red) : palette.line;
      const rowBackground = submitted ? (isCorrect ? 'rgba(33,129,91,0.13)' : 'rgba(217,120,91,0.12)') : palette.panel;
      return <View key={`${card.front}-${rowIndex}`} style={{ borderWidth: 1, borderColor: tone, borderRadius: 11, padding: compact ? 11 : 9, backgroundColor: rowBackground, gap: 8 }}>
        <View style={{ flexDirection: compact ? 'column' : 'row', alignItems: compact ? 'stretch' : 'center', gap: 9 }}>
          <View style={{ flex: 1, minHeight: compact ? 28 : 42, justifyContent: 'center' }}>
            {compact && <Text style={{ color: palette.muted, fontSize: 10, fontWeight: '800', marginBottom: 3 }}>PROMPT / SLOT</Text>}
            <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800', lineHeight: 20 }}>{card.front}</Text>
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            {compact && <Text style={{ color: palette.muted, fontSize: 10, fontWeight: '800' }}>MATCHED VALUE</Text>}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: openRow === rowIndex, disabled: submitted }}
              disabled={submitted}
              onPress={() => setOpenRow((previous) => previous === rowIndex ? null : rowIndex)}
              style={{ minHeight: 44, borderWidth: 1, borderColor: openRow === rowIndex ? 'rgba(116,208,157,0.68)' : palette.line, borderRadius: 8, paddingHorizontal: 11, paddingVertical: 9, backgroundColor: 'rgba(7,17,14,0.72)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
            >
              <Text numberOfLines={2} style={{ flex: 1, color: selected ? palette.ink : palette.muted, fontSize: 12, lineHeight: 17 }}>{selected || 'Choose a match…'}</Text>
              {!submitted && <Text style={{ color: palette.muted, fontSize: 15 }}>{openRow === rowIndex ? '⌃' : '⌄'}</Text>}
            </Pressable>
            {openRow === rowIndex && !submitted && <View style={{ borderWidth: 1, borderColor: palette.line, borderRadius: 9, backgroundColor: '#102019', overflow: 'hidden' }}>
              {options.map((option, optionIndex) => <Pressable key={`${option}-${optionIndex}`} accessibilityRole="button" accessibilityState={{ selected: selected === option }} onPress={() => selectAnswer(rowIndex, option)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 11, paddingVertical: 8, borderBottomWidth: optionIndex < options.length - 1 ? 1 : 0, borderColor: palette.line, backgroundColor: selected === option ? 'rgba(33,129,91,0.2)' : 'transparent' }}>
                <Text style={{ color: palette.ink, fontSize: 12, lineHeight: 17 }}>{option}</Text>
              </Pressable>)}
            </View>}
          </View>
        </View>
        {submitted && <View style={{ borderTopWidth: 1, borderColor: 'rgba(180,205,194,0.14)', paddingTop: 7, gap: 5 }}>
          <Text style={{ color: isCorrect ? palette.green : palette.red, fontSize: 12, fontWeight: '800' }}>{isCorrect ? '✓ Correct match' : `Correct match: ${card.back}`}</Text>
          {!!reference && <View style={{ borderLeftWidth: 2, borderColor: palette.yellow, paddingLeft: 9, gap: 5 }}>
            <Text style={{ color: palette.yellow, fontSize: 10, fontWeight: '900', letterSpacing: 0.7 }}>SOURCE TO REVIEW · {reference.sourceLabel || card.source || 'Linked material'}</Text>
            <Text numberOfLines={4} style={{ color: '#d7e2dc', fontSize: 12, lineHeight: 18 }}>{reference.passage}</Text>
            <Pressable accessibilityRole="button" onPress={() => onOpenReference(reference)} style={{ minHeight: 40, alignSelf: 'flex-start', justifyContent: 'center', paddingRight: 10 }}>
              <Text style={{ color: palette.green, fontSize: 12, fontWeight: '800' }}>Open source →</Text>
            </Pressable>
          </View>}
        </View>}
      </View>;
    })}

    {submitted && <View accessibilityLiveRegion="polite" style={{ borderRadius: 10, borderWidth: 1, borderColor: matchedCount === cards.length ? 'rgba(67,201,130,0.4)' : 'rgba(245,216,94,0.35)', backgroundColor: matchedCount === cards.length ? 'rgba(33,129,91,0.16)' : 'rgba(245,216,94,0.08)', padding: 12, gap: 4 }}>
      <Text style={{ color: matchedCount === cards.length ? palette.green : palette.yellow, fontSize: 14, fontWeight: '900' }}>{matchedCount === cards.length ? 'All matched' : `${matchedCount} of ${cards.length} correct`}</Text>
      <Text style={{ color: '#d5dfda', fontSize: 12, lineHeight: 18 }}>{matchedCount === cards.length ? 'Nice work. Continue when you’re ready.' : 'Review the corrected rows and open a linked source to revisit the material.'}</Text>
    </View>}

    {!!notice && <Text accessibilityLiveRegion="polite" style={{ color: palette.yellow, fontSize: 12, fontWeight: '700' }}>{notice}</Text>}

    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', borderTopWidth: 1, borderColor: palette.line, paddingTop: 11 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: roundIndex === 0 }} disabled={roundIndex === 0} onPress={() => changeRound(roundIndex - 1)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 11, borderWidth: 1, borderColor: palette.line, borderRadius: 10, opacity: roundIndex === 0 ? 0.45 : 1 }}>
        <Text style={{ color: palette.ink, fontSize: 12, fontWeight: '800' }}>← Previous set</Text>
      </Pressable>
      {!submitted && <Pressable accessibilityRole="button" accessibilityState={{ disabled: !allAnswered }} disabled={!allAnswered} onPress={submit} style={{ minHeight: 44, flex: compact ? 1 : undefined, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 15, borderRadius: 10, backgroundColor: allAnswered ? '#187a53' : 'rgba(255,255,255,0.07)', opacity: allAnswered ? 1 : 0.55 }}>
        <Text style={{ color: palette.ink, fontSize: 12, fontWeight: '900' }}>Check matches</Text>
      </Pressable>}
      {submitted && roundIndex < rounds.length - 1 && <Pressable accessibilityRole="button" onPress={() => changeRound(roundIndex + 1)} style={{ minHeight: 44, flex: compact ? 1 : undefined, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 15, borderRadius: 10, backgroundColor: '#187a53' }}>
        <Text style={{ color: palette.ink, fontSize: 12, fontWeight: '900' }}>Next set →</Text>
      </Pressable>}
      {submitted && roundIndex === rounds.length - 1 && <Text style={{ color: palette.green, fontSize: 12, fontWeight: '800' }}>Matching complete</Text>}
    </View>
  </View>;
}
