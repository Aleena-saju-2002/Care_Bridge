import { initials } from '../../utils/format';
import './Avatar.css';

interface AvatarProps {
  name?: string;
  src?: string;
  className?: string;
}

// The user's photo, or their initials when there is no photo (no outside image needed)
export default function Avatar({ name, src, className = '' }: AvatarProps) {
  if (src) return <img src={src} alt={name ?? 'User'} className={`cb-avatar ${className}`} />;
  return (
    <span className={`cb-avatar cb-avatar--initials ${className}`} role="img" aria-label={name ?? 'User'}>
      {initials(name)}
    </span>
  );
}