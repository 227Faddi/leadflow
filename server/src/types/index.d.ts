// Shape of req.user. Passport declares `req.user?: Express.User`; we extend that interface
// instead of redeclaring req.user, so verifyJWT and the OAuth strategies share one type.
declare global {
  namespace Express {
    interface User {
      id: string;
    }
  }
}

export {};
