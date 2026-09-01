export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'late';

export interface Invoice {
  id: number;
  reference: string;
  status: InvoiceStatus;
  clientName: string;
  issuedAt: string;
  dueAt: string;
  totalTtc: string;
  quoteReference: string | null;
}

export interface InvoiceFromQuote {
  quoteId: number;
  status: 'draft' | 'sent';
  issuedAt: string;
  dueAt: string;
  paymentTerms: string;
}

export interface InvoiceLinePayload {
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
}

export interface CreateInvoicePayload {
  clientId: number;
  status: 'draft' | 'sent';
  issuedAt: string;
  dueAt: string;
  paymentTerms: string;
  lines: InvoiceLinePayload[];
}
