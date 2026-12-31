/** Показує перше незаповнене поле форми: у довгому вікні помилка може бути поза екраном. */
export const scrollToFirstError = (container: HTMLElement | null) => {
  // Помилки з'являються після наступного рендеру.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      container?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' });
    }),
  );
};
