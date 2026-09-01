import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment';
import {CreateQuotePayload, Quote, QuoteDetail, QuoteLinePayload} from './quote.model';

@Injectable({
  providedIn: 'root',
})
export class QuoteService {
  private readonly http = inject(HttpClient);

  list(): Observable<Quote[]> {
    return this.http.get<Quote[]>(`${environment.apiUrl}/quotes`);
  }

  create(payload: CreateQuotePayload): Observable<Quote> {
    return this.http.post<Quote>(`${environment.apiUrl}/quotes`, payload);
  }

  get(id: number): Observable<QuoteDetail> {
    return this.http.get<QuoteDetail>(`${environment.apiUrl}/quotes/${id}`);
  }

  update(
    id: number,
    payload: {
      clientId: number;
      paymentTerms: string;
      validityDays: number;
      lines: QuoteLinePayload[];
    },
  ): Observable<QuoteDetail> {
    return this.http.patch<QuoteDetail>(
      `${environment.apiUrl}/quotes/${id}`,
      payload,
    );
  }


}
