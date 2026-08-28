import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment';
import { Company } from '../auth/auth.models';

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
>;

@Injectable({
  providedIn: 'root',
})
export class CompanyService {
  private readonly http = inject(HttpClient);

  updateMyCompany(payload: UpdateCompanyPayload): Observable<Company> {
    return this.http.patch<Company>(
      `${environment.apiUrl}/company/me`,
      payload,
    );
  }
}
