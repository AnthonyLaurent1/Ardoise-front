import { Injectable, inject } from '@angular/core';
import { defer, Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { Quote } from '../quotes/quote.model';
import { supabase } from '../supabase.client';
import { Client, ClientPayload } from './client.model';
import { QuoteService } from '../quotes/quote.service';

const clientFields = `
  id, type, name, email, phone, address, city, siret,
  contactName:contact_name,
  postalCode:postal_code,
  vatNumber:vat_number,
  createdAt:created_at
`;

@Injectable({ providedIn: 'root' })
export class ClientService {
  private readonly quotes = inject(QuoteService);
  private readonly auth = inject(AuthService);

  list(): Observable<Client[]> {
    return defer(async () => {
      const { data, error } = await supabase
        .from('client').select(clientFields).order('name');

      if (error) throw { error: { message: error.message } };
      return data as Client[];
    });
  }

 listQuotes(id: number): Observable<Quote[]> {
  return this.quotes.list(id);
}

  create(payload: ClientPayload): Observable<Client> {
    return defer(async () => {
      const companyId = this.auth.currentSession?.company.id;
      if (companyId == null) {
        throw { error: { message: 'Reconnecte-toi avant de créer un client.' } };
      }

      const { data, error } = await supabase
        .from('client')
        .insert({ ...this.toRow(payload), company_id: companyId })
        .select(clientFields)
        .single();

      if (error) throw { error: { message: error.message } };
      return data as Client;
    });
  }

  get(id: number): Observable<Client> {
    return defer(async () => {
      const { data, error } = await supabase
        .from('client').select(clientFields).eq('id', id).maybeSingle();

      if (error) throw { error: { message: error.message } };
      if (!data) throw { error: { message: 'Client introuvable.' } };
      return data as Client;
    });
  }

  update(id: number, payload: ClientPayload): Observable<Client> {
    return defer(async () => {
      const { data, error } = await supabase
        .from('client')
        .update(this.toRow(payload))
        .eq('id', id)
        .select(clientFields)
        .maybeSingle();

      if (error) throw { error: { message: error.message } };
      if (!data) throw { error: { message: 'Client introuvable.' } };
      return data as Client;
    });
  }

  delete(id: number): Observable<void> {
    return defer(async () => {
      const { data, error } = await supabase
        .from('client').delete().eq('id', id).select('id').maybeSingle();

      if (error) throw { error: { message: error.message } };
      if (!data) throw { error: { message: 'Client introuvable.' } };
    });
  }

  private toRow(payload: ClientPayload) {
    const optional = (value: string) => value.trim() || null;

    return {
      type: payload.type,
      name: payload.name.trim(),
      contact_name: optional(payload.contactName),
      email: optional(payload.email),
      phone: optional(payload.phone),
      address: optional(payload.address),
      postal_code: optional(payload.postalCode),
      city: optional(payload.city),
      siret: optional(payload.siret),
      vat_number: optional(payload.vatNumber),
    };
  }
}