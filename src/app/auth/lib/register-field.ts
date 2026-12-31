import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

/**
 * Поле перевіряється, коли людина з нього вийшла, але лише якщо щось введено:
 * порожнє не червоніє від переходу за посиланням поруч. Помилка зникає, щойно її виправили.
 */
export const registerField = <Values extends FieldValues>(
  form: UseFormReturn<Values>,
  name: Path<Values>,
  /** Поле, яке залежить від цього: повтор пароля. */
  dependent?: Path<Values>,
) =>
  form.register(name, {
    onBlur: event => {
      if (event.target.value) void form.trigger(name);
    },
    onChange: () => {
      for (const field of [name, dependent]) {
        if (field && form.getFieldState(field).error) void form.trigger(field);
      }
    },
  });
