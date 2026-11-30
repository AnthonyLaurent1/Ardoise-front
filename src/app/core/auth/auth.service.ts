import { Injectable } from '@angular/core';
import {defer, Observable} from 'rxjs';
import {
  AuthSession,
  MeResponse,
  RegisterPayload,
} from './auth.models';
import { supabase } from '../supabase.client';

export type SessionState =
  | 'authenticated'
  | 'unauthenticated'
  | 'unavailable';

export const companyFields = `
  id, name, siret, address, city, website, phone,
  postalCode:postal_code,
  contactEmail:contact_email,
  vatNumber:vat_number,
  defaultPaymentTerms:default_payment_terms,
  vatOnDebits:vat_on_debits
`;
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly tokenKey = 'ardoise_token';

  private session: AuthSession | null = null;

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  get currentSession(): AuthSession | null {
    return this.session;
  }

  get isAuthenticated(): boolean {
    return this.token !== null;
  }

  register(payload: RegisterPayload): Observable<void> {
  return defer(async () => {
    const firstName = payload.firstName.trim();
    const lastName = payload.lastName.trim();
    const companyName = payload.companyName.trim();

    if (!firstName || !lastName || !companyName) {
      throw {
        error: { message: 'Le prénom, le nom et le nom de l’entreprise sont obligatoires.' },
      };
    }

    const { error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        emailRedirectTo: `${window.location.origin}/connexion`,
        data: {
          ardoise_signup: true,
          first_name: firstName,
          last_name: lastName,
          company_name: companyName,
          siret: payload.siret,
          address: payload.address,
          postal_code: payload.postalCode,
          city: payload.city,
          website: payload.website,
          contact_email: payload.contactEmail,
          phone: payload.phone,
          vat_number: payload.vatNumber,
          default_payment_terms: payload.defaultPaymentTerms,
        },
      },
    });

    if (error) throw { error: { message: error.message } };
  });
}

  login(email: string, password: string): Observable<AuthSession> {
  return defer(async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw { error: { message: error.message } };

    localStorage.removeItem(this.tokenKey);

    const session = await this.loadSupabaseSession();
    if (!session) {
      throw { error: { message: 'Aucun profil Ardoise associé à ce compte.' } };
    }
    return session;
  });
}

restoreSession(): Observable<SessionState> {
  return defer(async (): Promise<SessionState> => {
    try {
      this.session ??= await this.loadSupabaseSession();
      return this.session ? 'authenticated' : 'unauthenticated';
    } catch {
      return 'unavailable';
    }
  });
}

logout(): Observable<void> {
  return defer(async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } finally {
      this.clearSession();
    }
  });
}

private async loadSupabaseSession(): Promise<AuthSession | null> {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) return null;

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, company_id, first_name, last_name')
    .eq('auth_user_id', session.user.id)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile) return null;

  const { data: company, error: companyError } = await supabase
    .from('company')
    .select(companyFields)
    .eq('id', profile.company_id)
    .single();

  if (companyError) throw companyError;

  this.session = {
    token: session.access_token,
    user: {
      id: profile.id,
      email: session.user.email ?? '',
      firstName: profile.first_name ?? '',
      lastName: profile.last_name ?? '',
      roles: ['ROLE_USER'],
    },
    company,
  };

  return this.session;
}

me(): Observable<MeResponse> {
  return defer(async () => {
    const session = await this.loadSupabaseSession();

    if (!session) {
      throw { error: { message: 'Reconnecte-toi pour charger les paramètres.' } };
    }

    return { user: session.user, company: session.company };
  });
}
  
  completeLogin(): Observable<SessionState> {
    return this.restoreSession();
  }

  updateCurrentCompany(company: AuthSession['company']): void {
    if (!this.session) {
      return;
    }

    this.session = {
      ...this.session,
      company,
    };
  }

  private persistSession(session: AuthSession): void {
    localStorage.setItem(this.tokenKey, session.token);
    this.session = session;
  }

  private clearSession(): void {
    localStorage.removeItem(this.tokenKey);
    this.session = null;
  }
}
