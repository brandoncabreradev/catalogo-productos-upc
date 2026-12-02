declare module 'passport-jwt' {
  import type { IncomingMessage } from 'node:http';

  type TokenExtractor = (request: IncomingMessage) => string | null;
  type VerifyCallback = (error: Error | null, user?: unknown) => void;

  export const ExtractJwt: {
    fromAuthHeaderAsBearerToken(): TokenExtractor;
  };

  export class Strategy {
    constructor(
      options: {
        jwtFromRequest: TokenExtractor;
        secretOrKey: string;
        algorithms: string[];
      },
      verify: (payload: unknown, done: VerifyCallback) => void,
    );
  }
}
