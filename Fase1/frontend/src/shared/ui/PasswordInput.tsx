import { forwardRef, useState, type ChangeEvent } from 'react';
import { Input, type InputProps } from './Input';

export const PasswordInput = forwardRef<HTMLInputElement, InputProps>(
  ({ onChange, ...props }, ref) => {
    const [value, setValue] = useState('');

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      setValue(e.target.value);
      if (onChange) {
        onChange(e);
      }
    };

    const criteria = {
      length: value.length >= 8,
      upper: /[A-Z]/.test(value),
      lower: /[a-z]/.test(value),
      number: /[0-9]/.test(value),
    };

    return (
      <div className="bg-gray-50 border border-gray-200 p-4 rounded-md">
        <Input
          {...props}
          type="password"
          ref={ref}
          onChange={handleChange}
        />
        <div className="mt-2 text-xs grid grid-cols-2 gap-1">
          <span className={criteria.length ? 'text-green-600' : 'text-gray-500'}>
            ✓ Mínimo 8 caracteres
          </span>
          <span className={criteria.upper ? 'text-green-600' : 'text-gray-500'}>
            ✓ Al menos una mayúscula
          </span>
          <span className={criteria.lower ? 'text-green-600' : 'text-gray-500'}>
            ✓ Al menos una minúscula
          </span>
          <span className={criteria.number ? 'text-green-600' : 'text-gray-500'}>
            ✓ Al menos un número
          </span>
        </div>
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';
