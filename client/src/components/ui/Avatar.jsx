import { getInitials, getAvatarColor } from '../../utils/helpers';

export default function Avatar({ name = '', src, size = 'md', className = '' }) {
  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  };
  const color = getAvatarColor(name);
  if (src) {
    return (
      <img src={src} alt={name}
        className={`${sizes[size]} rounded-full object-cover ring-2 ring-white dark:ring-slate-800 ${className}`} />
    );
  }
  return (
    <div className={`${sizes[size]} ${color} rounded-full flex items-center justify-center font-bold text-white ring-2 ring-white dark:ring-slate-800 flex-shrink-0 ${className}`}>
      {getInitials(name)}
    </div>
  );
}
