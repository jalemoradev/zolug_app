// Espejo de la entidad companies del backend (Docs/modelo-datos.md §3E).
// Zolug sirve a UNA sola empresa: esto es su perfil, no multi-tenant.
export interface Company {
  id: string;
  nit: string;
  name: string;
  tradeName: string | null;
  slogan: string | null;
  logoUrl: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// Payload de POST /companies (los opcionales se omiten, no van como '').
export interface CreateCompanyPayload {
  nit: string;
  name: string;
  tradeName?: string;
  slogan?: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
}

export type UpdateCompanyPayload = Partial<CreateCompanyPayload>;
