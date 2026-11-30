export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

export interface Company {
  id: number;
  name: string;
  siret?: string | null;
  address?: string | null;
  postalCode?: string | null;
  city?: string | null;
  website?: string | null;
  contactEmail?: string | null;
  phone?: string | null;
  vatNumber?: string | null;
  defaultPaymentTerms?: string | null;
  vatOnDebits?: boolean;
}

export interface AuthSession {
  token: string;
  user: User;
  company: Company;
}

export interface LoginResponse {
  token: string;
}

export interface RegisterResponse extends AuthSession {}

export interface MeResponse {
  user: User;
  company: Company;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  companyName: string;
  siret: string;
  vatNumber: string;
  address: string;
  postalCode: string;
  city: string;
  contactEmail: string;
  phone: string;
  website: string;
  defaultPaymentTerms: string;
}
