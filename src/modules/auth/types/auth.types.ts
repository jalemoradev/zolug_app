// UserType espeja el enum del backend (Docs/modelo-datos.md).
export type UserType =
  | 'SUPER'
  | 'ADMINISTRATOR'
  | 'COORDINATOR'
  | 'ADVISOR'
  | 'LAWYER'
  | 'LAWYER_ASSISTANT';

// Usuario autenticado. Misma forma en GET /auth/me (data) y en
// POST /auth/login (data.user) — el backend usa el select de findByIdSafe.
export interface AuthUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  userType: UserType;
  active: boolean;
}

// Credenciales enviadas a POST /auth/login.
export interface LoginCredentials {
  username: string;
  password: string;
}
