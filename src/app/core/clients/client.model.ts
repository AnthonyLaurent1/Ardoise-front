export type ClientType = 'individual' | 'business';

export interface Client {
  id: number;
  type: ClientType;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  postalCode: string | null;
  city: string | null;
  siret: string | null;
  vatNumber: string | null;
  createdAt: string;
}

export interface ClientPayload {
  type: ClientType;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  siret: string;
  vatNumber: string;
}
