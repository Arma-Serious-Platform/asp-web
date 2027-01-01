'use client';

import Image from 'next/image';
import { FC, FormEvent, useEffect, useState } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { Input } from '@/shared/ui/atoms/input';

import { buildSocialUrl, getSocialProfileValue, SocialKeys, socialsConfig, validateSocialProfileValue } from './data';

type SocialValues = Partial<Record<SocialKeys, string | null>>;

const getValues = (socials: SocialValues) =>
  Object.fromEntries(socialsConfig.map(({ key }) => [key, getSocialProfileValue(key, socials[key])])) as Record<
    SocialKeys,
    string
  >;

/** Ті самі посилання, що й у `ChangeSocials`, але поля відкриті одразу. */
export const SocialsForm: FC<{
  socials: SocialValues;
  isLoading?: boolean;
  onChange: (changes: Partial<Record<SocialKeys, string>>) => Promise<void> | void;
}> = ({ socials, isLoading, onChange }) => {
  const saved = getValues(socials);
  const savedKey = JSON.stringify(saved);
  const [values, setValues] = useState(saved);

  useEffect(() => {
    setValues(JSON.parse(savedKey));
  }, [savedKey]);

  const changedKeys = socialsConfig.map(({ key }) => key).filter(key => values[key].trim() !== saved[key].trim());
  const hasErrors = changedKeys.some(key => validateSocialProfileValue(key, values[key]));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!changedKeys.length || hasErrors || isLoading) return;

    void onChange(Object.fromEntries(changedKeys.map(key => [key, buildSocialUrl(key, values[key])])));
  };

  return (
    <form className="grid grid-cols-2 items-end gap-x-3 gap-y-2.5 sm:gap-x-4" onSubmit={handleSubmit}>
      {socialsConfig.map(({ key, label, placeholder, icon }) => (
        <label key={key} className="min-w-0">
          <span className="mb-1 flex items-center gap-2 text-zinc-300">
            <Image src={icon} alt="" width={18} height={18} className="size-4.5" />
            {label}
          </span>
          <Input
            placeholder={placeholder}
            value={values[key]}
            disabled={isLoading}
            error={validateSocialProfileValue(key, values[key]) ?? undefined}
            className="h-11 px-3 text-base sm:h-10"
            onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))}
          />
        </label>
      ))}
      <Button
        type="submit"
        disabled={!changedKeys.length || hasErrors || isLoading}
        className="h-11 rounded-lg px-6 text-base font-semibold sm:h-10 sm:justify-self-start">
        Зберегти
      </Button>
    </form>
  );
};
