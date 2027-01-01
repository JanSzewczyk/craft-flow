export {};

declare global {
  interface CustomJwtSessionClaims {
    metadata?: {
      roles?: Array<string>;
      onboardingComplete?: boolean;
    };
  }

  interface UserPublicMetadata {
    onboardingComplete?: boolean;
    roles?: Array<string>;
  }
}
