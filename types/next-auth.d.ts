import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      username?: string;
      user_id?: number;
      [key: string]: any;
    };
    accessToken?: string;
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    username?: string;
    user_id?: number;
    accessToken?: string;
    [key: string]: any;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    user?: {
      id: string;
      name?: string | null;
      email?: string | null;
      username?: string;
      user_id?: number;
      [key: string]: any;
    };
    accessToken?: string;
  }
}

