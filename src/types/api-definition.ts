export interface User {
  id: string;
  email: string;
  name: string;
}

export type ApiDefinition = {
  "/auth/login": {
    POST: {
      body: { email: string; password: string };
      response: { token: string; user: User };
    };
  };
  "/auth/register": {
    POST: {
      body: { email: string; name: string; password: string };
      response: { success: boolean };
    };
  };
  "/users/profile": {
    GET: {
      params: { userId: string };
      response: User;
    };
  };
};