import { Injectable, inject } from '@angular/core';
import { defer, Observable } from 'rxjs';
import { Company } from '../auth/auth.models';
import { AuthService, companyFields } from '../auth/auth.service';
import { supabase } from '../supabase.client';

export type UpdateCompanyPayload = Pick<
  Company,
  | 'name'
  | 'siret'
  | 'address'
  | 'postalCode'
  | 'city'
  | 'website'
  | 'contactEmail'
  | 'phone'
  | 'vatNumber'
  | 'defaultPaymentTerms'
> & { vatOnDebits: boolean };

@Injectable({
  providedIn: 'root',
})
export class CompanyService {
private readonly auth = inject(AuthService);
private readonly logos = supabase.storage.from('company-logos');


updateMyCompany(payload: UpdateCompanyPayload): Observable<Company> {
  return defer(async () => {
    const companyId = this.auth.currentSession?.company.id;
    if (companyId == null) {
      throw { error: { message: 'Reconnecte-toi pour modifier ton entreprise.' } };
    }

    const name = payload.name.trim();
    if (!name) {
      throw { error: { message: 'Le nom de l’entreprise est obligatoire.' } };
    }

    const optional = (value?: string | null) => value?.trim() || null;

    const { data, error } = await supabase
      .from('company')
      .update({
        name,
        siret: optional(payload.siret),
        address: optional(payload.address),
        postal_code: optional(payload.postalCode),
        city: optional(payload.city),
        website: optional(payload.website),
        contact_email: optional(payload.contactEmail),
        phone: optional(payload.phone),
        vat_number: optional(payload.vatNumber),
        default_payment_terms: optional(payload.defaultPaymentTerms),
        vat_on_debits: payload.vatOnDebits,
      })
      .eq('id', companyId)
      .select(companyFields)
      .maybeSingle();

    if (error) throw { error: { message: error.message } };
    if (!data) throw { error: { message: 'Entreprise introuvable.' } };

    return data;
  });
}

async uploadLogo(file: File): Promise<void> {
  if (file.type !== 'image/png' || file.size > 2 * 1024 * 1024) {
    throw new Error('Choisis un fichier PNG de 2 Mo maximum.');
  }

  const { error } = await this.logos.upload(`${this.logoFolder()}/logo.png`, file, {
    upsert: true,
    contentType: 'image/png',
    cacheControl: '0',
  });

  if (error) throw error;
}

async getLogoUrl(): Promise<string | null> {
  const folder = this.logoFolder();
  const { data: files, error: listError } = await this.logos.list(folder);

  if (listError) throw listError;
  if (!files.some((file) => file.name === 'logo.png')) return null;

  const { data, error } = await this.logos.createSignedUrl(`${folder}/logo.png`, 3600);
  if (error) throw error;

  return data.signedUrl;
}

async downloadLogo(): Promise<Blob | null> {
  const folder = this.logoFolder();
  const { data: files, error: listError } = await this.logos.list(folder);

  if (listError) throw listError;
  if (!files.some((file) => file.name === 'logo.png')) return null;

  const { data, error } = await this.logos.download(`${folder}/logo.png`);
  if (error) throw error;

  return data;
}

private logoFolder(): string {
  const companyId = this.auth.currentSession?.company.id;
  if (companyId == null) {
    throw new Error('Reconnecte-toi pour accéder au logo.');
  }

  return String(companyId);
}
}
