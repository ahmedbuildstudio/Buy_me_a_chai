import 'react';
import 'next-auth';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'iconify-icon': any;
    }
  }
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      provider?: string | null;
      role?: string | null;
      username?: string | null;
      displayName?: string | null;
      pageSlug?: string | null;
      bio?: string | null;
      coverImage?: string | null;
      profileImage?: string | null;
      onboardingCompleted?: boolean;
      onboardingStep?: number;
    };
  }
}

export {};
