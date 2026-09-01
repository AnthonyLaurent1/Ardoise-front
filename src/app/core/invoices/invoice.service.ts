import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment';
import {CreateInvoicePayload, Invoice, InvoiceFromQuote} from './invoice.model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceService {
  private readonly http = inject(HttpClient);

  list(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${environment.apiUrl}/invoices`);
  }

  createFromQuote(payload: InvoiceFromQuote): Observable<Invoice> {
    return this.http.post<Invoice>(
      `${environment.apiUrl}/invoices/from-quote`,
      payload,
    );
  }

  create(payload: CreateInvoicePayload): Observable<Invoice> {
    return this.http.post<Invoice>(
      `${environment.apiUrl}/invoices`,
      payload,
    );
  }
}
