export interface Quote {
  id: number;
  reference: string;
  status: 'draft' | 'sent' | 'accepted' | 'expired' | 'invoiced';
  clientName: string;
  issuedAt: string;
  validUntil: string;
  totalHt: string;
  totalTax: string;
  totalTtc: string;
}

export interface QuoteLinePayload {
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
}

export interface CreateQuotePayload {
  clientId: number;
  paymentTerms: string;
  validityDays: number;
  lines: QuoteLinePayload[];
}

export interface QuoteDetail {
  id: number;
  reference: string;
  status: string;
  acceptedAt: string | null;
  issuedAt: string;
  validUntil: string;
  validityDays: number;
  paymentTerms: string | null;
  totalHt: number;
  totalTax: number;
  totalTtc: number;
  client: {
    id: number;
    name: string;
    email: string | null;
    address: string | null;
    postalCode: string | null;
    city: string | null;
  };
  lines: QuoteLinePayload[];
}
