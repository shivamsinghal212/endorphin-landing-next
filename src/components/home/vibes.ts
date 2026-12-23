import type { Vibe } from '@/lib/home-picks';
import type { IconName } from './Art';

/** One colour and one chest icon per kind of club, used wherever clubs are drawn. */
export const VIBES: Record<Vibe, { crew: string; tint: string; trim: string; icon: IconName }> = {
  coffee: { crew: 'Coffee crew', tint: 'var(--ef-sun)', trim: '#E3A900', icon: 'coffee' },
  party: { crew: 'Party crew', tint: 'var(--ef-pink)', trim: '#E6232A', icon: 'music' },
  play: { crew: 'Games crew', tint: 'var(--ef-periwinkle)', trim: '#1F5BFF', icon: 'ball' },
  race: { crew: 'Race crew', tint: 'var(--ef-coral)', trim: '#E6232A', icon: 'stopwatch' },
  fit: { crew: 'Fitness crew', tint: 'var(--ef-mint)', trim: '#1FA35B', icon: 'dumbbell' },
};
