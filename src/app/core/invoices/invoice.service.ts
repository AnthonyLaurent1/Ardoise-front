import { Injectable } from '@angular/core';
import { defer, Observable } from 'rxjs';
import {CreateInvoicePayload, Invoice, InvoiceFromQuote} from './invoice.model';
import { supabase } from '../supabase.client';

type ClientInvoice = Pick<Invoice, 'id' | 'reference' | 'status' | 'issuedAt'> & { totalTtc: number };

@Injectable({
  providedIn: 'root',
})
export class InvoiceService {

  listForClient(clientId: number): Observable<ClientInvoice[]> {
    return defer(async () => {
      const { data, error } = await supabase
        .from('invoice')
        .select('id,reference,status,issuedAt:issued_at,totalTtc:total_ttc')
        .eq('client_id', clientId)
        .order('issued_at', { ascending: false })
        .order('id', { ascending: false });

      if (error) throw error;
      return data as ClientInvoice[];
    });
  }

 list(): Observable<Invoice[]> {
  return defer(async () => {
    const { data, error } = await supabase
      .from('invoice_summary')
      .select('*')
      .order('issuedAt', { ascending: false })
      .order('id', { ascending: false });

    if (error) throw { error: { message: error.message } };
    return data as Invoice[];
  });
}

createFromQuote(payload: InvoiceFromQuote): Observable<Invoice> {
  return defer(async () => {
    const { data, error } = await supabase.rpc('create_invoice_from_quote_with_mentions', {
      p_quote_id: payload.quoteId,
      p_status: payload.status,
      p_issued_at: payload.issuedAt,
      p_due_at: payload.dueAt,
      p_payment_terms: payload.paymentTerms,
      p_operation_type: payload.operationType,
      p_delivery_address: payload.deliveryAddress,
    });

    if (error) throw { error: { message: error.message } };
    return data as Invoice;
  });
} 

 create(payload: CreateInvoicePayload): Observable<Invoice> {
  return defer(async () => {
    const { data, error } = await supabase.rpc('create_invoice_with_mentions', {
      p_client_id: payload.clientId,
      p_status: payload.status,
      p_issued_at: payload.issuedAt,
      p_due_at: payload.dueAt,
      p_payment_terms: payload.paymentTerms,
      p_lines: payload.lines,
      p_operation_type: payload.operationType,
      p_delivery_address: payload.deliveryAddress,
    });

    if (error) throw { error: { message: error.message } };
    return data as Invoice;
  });
}
}
