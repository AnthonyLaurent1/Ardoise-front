import { Icon } from '../../shared/icon/icon';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { operationLabels } from '../../core/invoices/invoice-mentions';
import { Invoice, InvoiceStatus } from '../../core/invoices/invoice.model';
import { InvoiceService } from '../../core/invoices/invoice.service';

@Component({
  selector: 'app-factures',
  imports: [Icon, RouterLink],
  templateUrl: './factures.html',
  styleUrl: './factures.scss',
})
export class Factures implements OnInit {
  private readonly invoiceService = inject(InvoiceService);
  private readonly route = inject(ActivatedRoute);
  readonly operationLabels = operationLabels;

  invoices: Invoice[] = [];
  loading = true;
  errorMessage = '';

  search = '';
  selectedStatus: InvoiceStatus | 'all' = 'all';
  selectedClient = 'all';
  selectedId: number | null = null;
  detailOpen = false;

  get selectedInvoice(): Invoice | undefined {
    const invoices = this.filteredInvoices;
    return invoices.find((invoice) => invoice.id === this.selectedId) ?? invoices[0];
  }

  openInvoice(id: number): void {
    this.selectedId = id;
    this.detailOpen = true;
  }

  ngOnInit(): void {
    this.invoiceService.list().subscribe({
      next: (invoices) => {
        this.invoices = invoices;
        const incomingId = Number(this.route.snapshot.queryParamMap.get('facture'));
        if (invoices.some((invoice) => invoice.id === incomingId)) this.openInvoice(incomingId);
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les factures.';
        this.loading = false;
      },
    });
  }

  statusLabel(status: InvoiceStatus): string {
    return {
      draft: 'Brouillon',
      sent: 'Envoyée',
      paid: 'Payée',
      late: 'En retard',
    }[status];
  }

  get filteredInvoices(): Invoice[] {
    const search = this.search.toLowerCase().trim();

    return this.invoices.filter((invoice) => {
      const matchesSearch =
        !search ||
        invoice.reference.toLowerCase().includes(search) ||
        invoice.clientName.toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'all' ||
        invoice.status === this.selectedStatus;

      const matchesClient =
        this.selectedClient === 'all' ||
        invoice.clientName === this.selectedClient;

      return matchesSearch && matchesStatus && matchesClient;
    });
  }

  get clientNames(): string[] {
    return [...new Set(this.invoices.map((invoice) => invoice.clientName))].sort(
      (first, second) => first.localeCompare(second),
    );
  }

  stampClass(status: InvoiceStatus): string {
    return `stamp--${status}`;
  }

  formatAmount(amount: string): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(Number(amount));
  }

  formatDate(date: string): string {
    return new Intl.DateTimeFormat('fr-FR').format(new Date(date));
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }
}
