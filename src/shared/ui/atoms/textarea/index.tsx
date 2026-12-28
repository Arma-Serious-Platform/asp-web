import * as React from 'react';

import { Field, FIELD_BOX_CLASS_NAME } from '@/shared/ui/atoms/field';
import { cn } from '@/shared/utils/cn';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
  label?: React.ReactNode;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, value: propValue, onChange, error, label, id, rows = 4, ...props }, ref) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    const [value, setValue] = React.useState(propValue || '');

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setValue(e.target.value);

      if (onChange) onChange(e);
    };

    React.useEffect(() => {
      setValue(propValue || '');
    }, [propValue]);

    return (
      <Field label={label} error={error} id={textareaId}>
        <textarea
          ref={ref}
          id={textareaId}
          value={value}
          onChange={handleChange}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          className={cn(FIELD_BOX_CLASS_NAME, 'block resize-y px-3.5 py-2.5 leading-normal', className)}
          {...props}
        />
      </Field>
    );
  },
);

Textarea.displayName = 'Textarea';

export { Textarea };
