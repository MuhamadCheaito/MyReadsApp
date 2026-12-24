import { genreOrder } from '@/fixtures/books';
import { useI18n } from '@/i18n';
import { genreLabel } from '@/lib/books';
import type { GenreId } from '@/types';

import { Chip, ChipGroup } from './controls';

type InterestChipsProps =
  | { kind: 'genres'; selected: GenreId[]; onToggle: (value: GenreId) => void; compact?: boolean }
  | { kind: 'languages'; selected: string[]; onToggle: (value: string) => void; compact?: boolean };

/** Genre and book-language choices, shared by first-time setup and Edit profile. */
export function InterestChips(props: InterestChipsProps) {
  const i18n = useI18n();
  const { t } = i18n;
  if (props.kind === 'genres') {
    return (
      <ChipGroup>
        {genreOrder.map((id) => (
          <Chip
            key={id}
            check
            compact={props.compact}
            label={genreLabel(id, i18n)}
            selected={props.selected.includes(id)}
            onPress={() => props.onToggle(id)}
          />
        ))}
      </ChipGroup>
    );
  }
  const languages = [
    ['ar', t.arabic],
    ['en', t.english],
    ['fr', t.french],
  ];
  return (
    <ChipGroup>
      {languages.map(([value, label]) => (
        <Chip
          key={value}
          check
          compact={props.compact}
          label={label}
          selected={props.selected.includes(value)}
          onPress={() => props.onToggle(value)}
        />
      ))}
    </ChipGroup>
  );
}
