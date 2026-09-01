import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment';
import {Client, ClientPayload} from './client.model';
import { Quote } from '../quotes/quote.model';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private readonly http = inject(HttpClient);

  list(): Observable<Client[]> {
    return this.http.get<Client[]>(`${environment.apiUrl}/clients`);
  }

  listQuotes(id: number): Observable<Quote[]> {
    return this.http.get<Quote[]>(
      `${environment.apiUrl}/clients/${id}/quotes`,
    );
  }

  create(payload: ClientPayload): Observable<Client> {
    return this.http.post<Client>(`${environment.apiUrl}/clients`, payload);
  }

  get(id: number): Observable<Client> {
    return this.http.get<Client>(`${environment.apiUrl}/clients/${id}`);
  }

  update(id: number, payload: ClientPayload): Observable<Client> {
    return this.http.patch<Client>(
      `${environment.apiUrl}/clients/${id}`,
      payload,
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/clients/${id}`);
  }
}
