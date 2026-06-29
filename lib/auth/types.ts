export type User = {
  id: number;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  isAdmin: boolean;
};

export type AuthResponse = {
  token: string;
  expiresAt: string;
  user: User;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
  name: string;
};
