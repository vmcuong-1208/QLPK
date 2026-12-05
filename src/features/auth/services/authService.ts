import type { User } from "../types/auth.type";

const mockUser = [
  {
    id: 1,
    username: "admin",
    password: "123456",
    fullName: "Admin",
    role: "admin" as const,
  },
  {
    id: 2,
    username: "user",
    password: "123456",
    fullName: "User",
    role: "user" as const,
  },
];

export const authService = {
  login: async (username: string, password: string): Promise<User | null> => {
    const foundUser = mockUser.find(
      (u) => u.username === username && u.password === password,
    );

    if (foundUser) {
      return {
        id: foundUser.id,
        username: foundUser.username,
        fullName: foundUser.fullName,
        role: foundUser.role,
      };
    }

    return null; // sign in false
  },
};
