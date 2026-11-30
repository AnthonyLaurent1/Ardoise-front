import { Injectable } from '@angular/core';
import { defer, Observable } from 'rxjs';
import { supabase } from '../supabase.client';
import { DashboardData } from './dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  get(month?: string): Observable<DashboardData> {
    return defer(async () => {
      const { data, error } = await supabase.rpc('get_dashboard', {
        p_month: month ?? null,
      });

      if (error) throw { error: { message: error.message } };
      return data as DashboardData;
    });
  }
}