export interface DashboardKpis {
  currentMonthRevenue: number;
  previousMonthRevenue: number;
  revenueVariation: number | null;

  quotesInProgress: {
    total: number;
    draft: number;
    sent: number;
  };

  pendingInvoices: {
    count: number;
    amount: number;
  };

  overdueInvoices: {
    count: number;
    amount: number;
    maximumDaysLate: number;
  };
}

export interface DashboardRevenueMonth {
  month: string;
  amount: number;
  current: boolean;
}

export interface DashboardActivity {
  type: 'invoice' | 'quote' | 'client';
  reference: string | null;
  status: string | null;
  clientName: string;
  amount: number | null;
  createdAt: string;
}

export interface DashboardData {
  selectedMonth: string;
  kpis: DashboardKpis;
  monthlyRevenue: DashboardRevenueMonth[];
  activities: DashboardActivity[];
}
