import { Injectable } from '@angular/core';
import { defer, Observable } from 'rxjs';
import {CreateQuotePayload, Quote, QuoteDetail} from './quote.model';
import { supabase } from '../supabase.client';

@Injectable({
  providedIn: 'root',
})
export class QuoteService {

list(clientId?: number): Observable<Quote[]> {
  return defer(async () => {
    const { data, error } = await supabase.rpc('list_quotes', {
      p_client_id: clientId ?? null,
    });

    if (error) throw { error: { message: error.message } };
    return data as Quote[];
  });
}

  create(payload: CreateQuotePayload): Observable<Quote> {
  return defer(async () => {
    const { data, error } = await supabase.rpc('create_quote', {
      p_client_id: payload.clientId,
      p_payment_terms: payload.paymentTerms,
      p_validity_days: payload.validityDays,
      p_lines: payload.lines,
    });

    if (error) throw { error: { message: error.message } };
    return data as Quote;
  });
}

get(id: number): Observable<QuoteDetail> {
  return defer(async () => {
    const { data, error } = await supabase.rpc('get_quote', {
      p_quote_id: id,
    });

    if (error) throw { error: { message: error.message } };
    if (!data) throw { error: { message: 'Devis introuvable.' } };

    return data as QuoteDetail;
  });
}

  update(id: number, payload: CreateQuotePayload): Observable<QuoteDetail> {
  return defer(async () => {
    const { data, error } = await supabase.rpc('update_quote', {
      p_quote_id: id,
      p_client_id: payload.clientId,
      p_payment_terms: payload.paymentTerms,
      p_validity_days: payload.validityDays,
      p_lines: payload.lines,
    });

    if (error) throw { error: { message: error.message } };
    return data as QuoteDetail;
  });
}

setStatus(id: number, status: 'sent' | 'accepted'): Observable<Quote['status']> {
  return defer(async () => {
    const { data, error } = await supabase.rpc('set_quote_status', {
      p_quote_id: id,
      p_status: status,
    });

    if (error) throw new Error(error.message);
    return data as Quote['status'];
  });
}

}
