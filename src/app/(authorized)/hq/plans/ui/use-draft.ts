import { ChangeEvent, KeyboardEvent, useState } from 'react';

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

/** Поле зберігається, коли з нього виходять або натискають Enter. Якщо зберегти не вдалося, текст лишається. */
export const useDraft = (value: string, onSave: (value: string) => Promise<boolean>) => {
  const [draft, setDraft] = useState<string | null>(null);

  const handleBlur = async () => {
    if (draft === null) return;

    const next = draft.trim();
    if (next === value || (await onSave(next))) setDraft(current => (current === draft ? null : current));
  };

  return {
    value: draft ?? value,
    onChange: (event: ChangeEvent<FieldElement>) => setDraft(event.target.value.replace(/\s*\n\s*/g, ' ')),
    onBlur: () => void handleBlur(),
    onKeyDown: (event: KeyboardEvent<FieldElement>) => {
      if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
      event.preventDefault();
      event.currentTarget.blur();
    },
  };
};
