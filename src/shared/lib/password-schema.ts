import { z } from 'zod';

/** Human-readable hint for password fields (sign-up, reset password, etc.). */
export const PASSWORD_REQUIREMENTS_HINT =
  'Мінімум 8 символів, велика й мала літера, цифра та спецсимвол';

export const passwordSchema = z
  .string()
  .min(1, "Обов'язкове поле")
  .min(8, 'Пароль повинен бути не менше 8 символів')
  .regex(/[A-Z]/, 'Потрібна хоча б одна велика літера (A–Z)')
  .regex(/[a-z]/, 'Потрібна хоча б одна мала літера (a–z)')
  .regex(/\d/, 'Потрібна хоча б одна цифра')
  // Лише ті символи, які приймає сервер: наприклад, «є» чи «№» він спецсимволами не вважає.
  .regex(/[ -/:-@[-`{-~£]/, 'Потрібен хоча б один спеціальний символ');

/** Ті самі вимоги окремими пунктами: форма показує, які вже виконано. */
export const PASSWORD_REQUIREMENTS: { label: string; isMet: (password: string) => boolean }[] = [
  { label: '8 символів', isMet: password => password.length >= 8 },
  { label: 'велика літера A–Z', isMet: password => /[A-Z]/.test(password) },
  { label: 'мала літера a–z', isMet: password => /[a-z]/.test(password) },
  { label: 'цифра', isMet: password => /\d/.test(password) },
  { label: 'спецсимвол, наприклад ! або _', isMet: password => /[ -/:-@[-`{-~£]/.test(password) },
];
