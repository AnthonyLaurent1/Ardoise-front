import type { InvoiceOperationType } from './invoice-mentions';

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
  operationType?: InvoiceOperationType | null;
  customerSiren?: string | null;
  deliveryAddress?: string | null;
  vatOnDebits?: boolean | null;
}

interface InvoiceMentionsPayload {
  operationType: InvoiceOperationType;
  deliveryAddress: string | null;
}

export interface InvoiceFromQuote extends InvoiceMentionsPayload {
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

export interface CreateInvoicePayload extends InvoiceMentionsPayload {
  clientId: number;
  status: 'draft' | 'sent';
  issuedAt: string;
  dueAt: string;
  paymentTerms: string;
  lines: InvoiceLinePayload[];
}
