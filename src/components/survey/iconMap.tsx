import type { ReactNode } from 'react';
import {
  Briefcase,
  Compass,
  GraduationCap,
  HeartHandshake,
  PiggyBank,
  Shield,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { QuestionIconName } from '@/types/question';

export function resolveQuestionIcon(name?: QuestionIconName): ReactNode | undefined {
  if (!name) return undefined;

  const props = { className: 'h-5 w-5', strokeWidth: 1.5 };

  switch (name) {
    case 'wallet':
      return <Wallet {...props} />;
    case 'piggy-bank':
      return <PiggyBank {...props} />;
    case 'trending-up':
      return <TrendingUp {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'briefcase':
      return <Briefcase {...props} />;
    case 'graduation-cap':
      return <GraduationCap {...props} />;
    case 'heart-handshake':
      return <HeartHandshake {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'shield':
      return <Shield {...props} />;
  }
}
