export {};

declare global {
  interface CustomJwtSessionClaims {
    metadata?: {
      roles?: string[];
      onboardingComplete?: boolean;
    };
  }

  interface UserPublicMetadata {
    onboardingComplete?: boolean;
    roles?: string[];
  }
}
