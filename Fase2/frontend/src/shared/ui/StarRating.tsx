import { useState } from 'react';
import { Star } from 'lucide-react';

export interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const LABELS: Record<number, string> = {
  0: '0 estrellas — Muy deficiente / Sin puntuación',
  1: '1 estrella — Deficiente',
  2: '2 estrellas — Regular',
  3: '3 estrellas — Bueno',
  4: '4 estrellas — Muy bueno',
  5: '5 estrellas — Excelente'
};

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8'
};

export const StarRating = ({
  value,
  onChange,
  readonly = false,
  size = 'md',
  showLabel = false,
  className = ''
}: StarRatingProps) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const displayValue = hoverValue !== null ? hoverValue : value;
  const starSizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const handleClick = (rating: number) => {
    if (readonly || !onChange) return;
    onChange(rating);
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className="flex items-center gap-1.5" role={readonly ? undefined : 'radiogroup'} aria-label="Calificación de 0 a 5 estrellas">
        {!readonly && onChange && (
          <button
            type="button"
            onClick={() => handleClick(0)}
            onMouseEnter={() => setHoverValue(0)}
            onMouseLeave={() => setHoverValue(null)}
            className={`px-2 py-1 text-xs rounded-md border transition-all ${
              displayValue === 0
                ? 'bg-amber-100 border-amber-400 text-amber-900 font-semibold shadow-xs'
                : 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200'
            }`}
            title="Asignar 0 estrellas"
            aria-label="0 estrellas"
          >
            0 ★
          </button>
        )}

        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = star <= displayValue;
            return (
              <button
                key={star}
                type="button"
                data-cy={readonly ? undefined : `estrella-${star}`}
                disabled={readonly}
                onClick={() => handleClick(star)}
                onMouseEnter={() => !readonly && setHoverValue(star)}
                onMouseLeave={() => !readonly && setHoverValue(null)}
                aria-label={`${star} ${star === 1 ? 'estrella' : 'estrellas'}`}
                className={`transition-transform focus:outline-none ${
                  readonly
                    ? 'cursor-default'
                    : 'cursor-pointer hover:scale-115 active:scale-95'
                }`}
              >
                <Star
                  className={`${starSizeClass} transition-colors ${
                    isFilled
                      ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                      : 'fill-transparent text-gray-300 hover:text-amber-200'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {showLabel && (
        <span className="text-xs font-medium text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/60 transition-all">
          {LABELS[displayValue] ?? `${displayValue} estrellas`}
        </span>
      )}
    </div>
  );
};
