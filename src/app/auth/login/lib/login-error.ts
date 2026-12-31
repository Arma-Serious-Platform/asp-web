import { isAxiosError } from 'axios';

import { AuthNotice, getApiMessage, getFailureNotice } from '../../lib/request-error';

/** Скільки діє ліміт спроб входу і кодів в API. */
const LOGIN_LIMIT_WAIT = '15 хвилин';

const PERMANENT_BAN_MESSAGE = 'Вас забанено назавжди';

const LOGIN_NOTICES: Record<string, AuthNotice> = {
  [PERMANENT_BAN_MESSAGE]: { title: 'Вас забанено назавжди', text: 'Вхід на сайт неможливий.' },
  'Please confirm your email before logging in': {
    title: 'Акаунт ще не підтверджено',
    text: 'Відкрийте посилання з листа, який ми надіслали. Воно діє 10 хвилин. Не встигли? Увійдіть ще раз, і ми надішлемо новий лист.',
    isWarning: true,
  },
  'Activation token expired. New token sent to your email': {
    title: 'Посилання застаріло, ми надіслали нове',
    text: 'Перевірте пошту. Нове посилання діє 10 хвилин.',
    isWarning: true,
  },
};

const TWO_FACTOR_EXPIRED_NOTICE: AuthNotice = {
  title: 'Час на введення коду минув',
  text: 'Увійдіть ще раз.',
  isWarning: true,
};

const TOO_MANY_CODES_MESSAGE = 'Too many failed verification attempts. Try again later.';

const TWO_FACTOR_NOTICES: Record<string, AuthNotice> = {
  'Invalid authentication code': {
    title: 'Невірний код',
    text: 'Перевірте його та спробуйте ще раз. Код у застосунку змінюється кожні 30 секунд.',
  },
  [TOO_MANY_CODES_MESSAGE]: {
    title: 'Забагато невірних кодів',
    text: `Зачекайте ${LOGIN_LIMIT_WAIT} і увійдіть ще раз.`,
  },
};

const FAILURE = { title: 'Не вдалося увійти', wait: LOGIN_LIMIT_WAIT };

export const isPermanentBan = (error: unknown) => getApiMessage(error) === PERMANENT_BAN_MESSAGE;

const getKnownNotice = (notices: Record<string, AuthNotice>, error: unknown) => notices[getApiMessage(error) ?? ''];

/** `null`: неправильний нікнейм, email або пароль, про це каже саме поле. */
export const getLoginNotice = (error: unknown): AuthNotice | null => {
  const notice = getKnownNotice(LOGIN_NOTICES, error);
  if (notice) return notice;

  return isAxiosError(error) && error.response?.status === 401 ? null : getFailureNotice(error, FAILURE);
};

/** `isRestart`: код уже не прийметься, треба почати вхід з пароля. */
export const getTwoFactorNotice = (error: unknown): { notice: AuthNotice; isRestart: boolean } => {
  const codeNotice = getKnownNotice(TWO_FACTOR_NOTICES, error);
  // Чекати довше, ніж живе токен входу, тож після забагатьох кодів починаємо з пароля.
  if (codeNotice) return { notice: codeNotice, isRestart: getApiMessage(error) === TOO_MANY_CODES_MESSAGE };

  const loginNotice = getLoginNotice(error);
  if (isPermanentBan(error) && loginNotice) return { notice: loginNotice, isRestart: true };

  // Решта 401 — недійсний або прострочений токен входу: він живе 5 хвилин.
  return loginNotice
    ? { notice: loginNotice, isRestart: false }
    : { notice: TWO_FACTOR_EXPIRED_NOTICE, isRestart: true };
};
