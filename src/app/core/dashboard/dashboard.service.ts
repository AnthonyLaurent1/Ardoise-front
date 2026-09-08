import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment';
import { DashboardData } from './dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(HttpClient);

  get(month?: string): Observable<DashboardData> {
    let params = new HttpParams();

    if (month) {
      params = params.set('month', month);
    }

    return this.http.get<DashboardData>(
      `${environment.apiUrl}/dashboard`,
      { params },
    );
  }
}
