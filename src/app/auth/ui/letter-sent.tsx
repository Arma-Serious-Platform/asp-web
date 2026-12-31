import { ClockIcon, InboxIcon, MailIcon } from 'lucide-react';
import { FC, ReactNode } from 'react';

import { ROUTES } from '@/shared/config/routes';

import { AuthText, AuthTitle } from './auth-card';
import { AuthActions, AuthButtonLink } from './auth-controls';
import { ResultIcon } from './auth-notice';

const isGmail = (email: string) => email.toLowerCase().endsWith('@gmail.com');

/** Лист надіслано: куди, скільки діє посилання і що робити, якщо листа немає. */
export const LetterSent: FC<{ title: string; text: ReactNode; timeNote: string; email?: string }> = ({
  title,
  text,
  timeNote,
  email = '',
}) => (
  <div role="status">
    <ResultIcon>
      <MailIcon />
    </ResultIcon>
    <AuthTitle>{title}</AuthTitle>
    <AuthText>{text}</AuthText>

    <ul className="mt-3.5 grid gap-1.5 text-[15.5px] leading-[1.4] text-zinc-300 [&_li]:grid [&_li]:grid-cols-[auto_minmax(0,1fr)] [&_li]:gap-2.5 [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:text-lime-400">
      <li>
        <ClockIcon aria-hidden />
        {timeNote}
      </li>
      <li>
        <InboxIcon aria-hidden />
        Листа немає? Перевірте папку «Спам».
      </li>
    </ul>

    <AuthActions>
      {isGmail(email) && (
        <AuthButtonLink href="https://mail.google.com/mail" target="_blank" rel="noopener noreferrer">
          Відкрити Gmail
        </AuthButtonLink>
      )}
      <AuthButtonLink isSecondary href={ROUTES.auth.login}>
        До входу
      </AuthButtonLink>
    </AuthActions>
  </div>
);

/** Адреса, на яку пішов лист. Довга переноситься, а не розсуває картку. */
export const LetterEmail: FC<{ email: string }> = ({ email }) => (
  <b className="font-semibold wrap-anywhere text-white">{email}</b>
);
