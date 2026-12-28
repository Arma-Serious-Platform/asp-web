import { isAxiosError } from 'axios';
import { ReactNode } from 'react';

/** Повідомлення в картці над формою. */
export type AuthNotice = {
  title: string;
  text?: ReactNode;
  /** Помаранчеве: нічого не зламалося, від людини потрібна дія. */
  isWarning?: boolean;
};

/** Текст помилки з API. */
export const getApiMessage = (error: unknown): string | undefined =>
  isAxiosError(error) ? error.response?.data?.message : undefined;

/** Запит не вдався, і річ не в тому, що ввела людина: немає зв'язку, вичерпано спроби або збій на сервері. */
export const getFailureNotice = (error: unknown, { title, wait }: { title: string; wait: string }): AuthNotice => {
  if (isAxiosError(error) && !error.response) {
    return { title: "Немає зв'язку із сайтом", text: "Перевірте з'єднання та спробуйте ще раз." };
  }

  if (isAxiosError(error) && error.response?.status === 429) {
    return { title: 'Забагато спроб', text: `Зачекайте ${wait} і спробуйте знову.` };
  }

  return { title, text: 'Спробуйте ще раз трохи пізніше.' };
};
