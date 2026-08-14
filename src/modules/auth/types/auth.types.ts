/** Rol por `code` del catálogo types_user_roles: SUPER, ADMINISTRATOR, COORDINATOR, ADVISOR, LAWYER… */
export type UserRoleCode = string;

/** El usuario autenticado tal como lo devuelve la API (nunca incluye token). */
export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  roleId: string;
  roleCode: UserRoleCode;
}

export interface LoginInput {
  username: string;
  password: string;
}
