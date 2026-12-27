import { Camera } from 'lucide-react';
import { CUSTOMER_AVATAR_PRESETS, CustomerEntity } from '../types';

interface CustomerAvatarProps {
  customer: Pick<CustomerEntity, 'name' | 'avatarIndex' | 'avatarUri'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showCameraBadge?: boolean;
  onClick?: () => void;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'h-9 w-9', text: 'text-base', badge: 'h-4 w-4', icon: 'h-2.5 w-2.5' },
  md: { box: 'h-12 w-12', text: 'text-xl', badge: 'h-5 w-5', icon: 'h-3 w-3' },
  lg: { box: 'h-14 w-14', text: 'text-2xl', badge: 'h-6 w-6', icon: 'h-3.5 w-3.5' },
  xl: { box: 'h-24 w-24', text: 'text-4xl', badge: 'h-7 w-7', icon: 'h-4 w-4' },
};

export function CustomerAvatar({
  customer,
  size = 'md',
  showCameraBadge = false,
  onClick,
  className = '',
}: CustomerAvatarProps) {
  const preset =
    CUSTOMER_AVATAR_PRESETS[customer.avatarIndex % CUSTOMER_AVATAR_PRESETS.length] ||
    CUSTOMER_AVATAR_PRESETS[0];
  const cfg = SIZE_MAP[size];

  const inner = (
    <span className={`relative inline-flex shrink-0 ${className}`}>
      <span
        className={`${cfg.box} ${preset.bgClass} ${preset.borderClass} inline-flex items-center justify-center overflow-hidden rounded-full border-2`}
      >
        {customer.avatarUri ? (
          <img
            src={customer.avatarUri}
            alt={`${customer.name} profile`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className={`${cfg.text} select-none`} aria-hidden="true">
            {preset.emoji}
          </span>
        )}
      </span>
      {showCameraBadge && (
        <span
          className={`${cfg.badge} absolute -bottom-0.5 -right-0.5 inline-flex items-center justify-center rounded-full border-2 border-white bg-teal-700 text-white`}
        >
          <Camera className={cfg.icon} />
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label="Change profile picture"
        className="cursor-pointer rounded-full transition-transform hover:scale-105"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
