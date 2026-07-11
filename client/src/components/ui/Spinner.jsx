export default function Spinner({ size = 'md', color = 'blue' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-7 h-7 border-2', lg: 'w-10 h-10 border-3' };
  const colors = {
    blue: 'border-blue-200 border-t-blue-600',
    white: 'border-white/30 border-t-white',
    slate: 'border-slate-200 border-t-slate-600',
  };
  return (
    <div className={`rounded-full animate-spin ${sizes[size]} ${colors[color]}`} />
  );
}
