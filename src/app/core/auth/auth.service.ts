import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {finalize, Observable, of} from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import {
  AuthSession,
  LoginResponse,
  MeResponse,
  RegisterPayload,
  RegisterResponse,
} from './auth.models';
import {environment} from '../../../environment';
export type SessionState =
  | 'authenticated'
  | 'unauthenticated'
  | 'unavailable';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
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
    return this.http
      .post<{ message: string }>(`${environment.apiUrl}/auth/register`, payload)
      .pipe(map(() => void 0));
  }

  login(email: string, password: string): Observable<AuthSession> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, {
        email,
        password,
      })
      .pipe(
        tap(({ token }) => localStorage.setItem(this.tokenKey, token)),
        map(() => void 0),
        map(() => ({
          token: this.token!,
          user: {} as AuthSession['user'],
          company: {} as AuthSession['company'],
        })),
      );
  }

  me(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${environment.apiUrl}/me`);
  }

  restoreSession(): Observable<SessionState> {
    if (!this.token) {
      return of('unauthenticated');
    }

    return this.me().pipe(
      tap(({ user, company }) => {
        this.session = {
          token: this.token!,
          user,
          company,
        };
      }),
      map(() => 'authenticated' as const),
      catchError((error) => {
        if (error.status === 401 || error.status === 403) {
          this.clearSession();
          return of('unauthenticated' as const);
        }

        return of('unavailable' as const);
      }),
    );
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

  logout(): Observable<void> {
    return this.http
      .post<void>(`${environment.apiUrl}/auth/logout`, {})
      .pipe(finalize(() => this.clearSession()));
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
