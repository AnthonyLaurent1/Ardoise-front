import { Icon } from '../../shared/icon/icon';
import {Component, inject} from '@angular/core';
import {QuoteService} from '../../core/quotes/quote.service';
import {Quote} from '../../core/quotes/quote.model';
import {ActivatedRoute, RouterLink} from '@angular/router';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-devis',
  imports: [Icon, RouterLink],
  templateUrl: './devis.html',
  styleUrl: './devis.scss',
})
export class Devis {
  private readonly quoteService = inject(QuoteService);
  private readonly route = inject(ActivatedRoute);

  quotes: Quote[] = [];
  loading = true;
  errorMessage = '';

  updatingStatus = false;
  search = '';
  selectedId: number | null = null;
  detailOpen = false;

  get filteredQuotes(): Quote[] {
    const search = this.search.trim().toLocaleLowerCase('fr');
    return this.quotes.filter((quote) =>
      (quote.reference + ' ' + quote.clientName).toLocaleLowerCase('fr').includes(search),
    );
  }

  get selectedQuote(): Quote | undefined {
    const quotes = this.filteredQuotes;
    return quotes.find((quote) => quote.id === this.selectedId) ?? quotes[0];
  }

  openQuote(id: number): void {
    this.selectedId = id;
    this.detailOpen = true;
  }

changeStatus(id: number, status: 'sent' | 'accepted'): void {
  if (this.updatingStatus) return;

  this.errorMessage = '';
  this.updatingStatus = true;

  this.quoteService.setStatus(id, status).pipe(
    finalize(() => { this.updatingStatus = false; }),
  ).subscribe({
    next: (savedStatus) => {
      this.quotes = this.quotes.map((quote) =>
        quote.id === id ? { ...quote, status: savedStatus } : quote,
      );
    },
    error: (error: Error) => {
      this.errorMessage = error.message;
    },
  });
}

  ngOnInit(): void {
    this.quoteService.list().subscribe({
      next: (quotes) => {
        this.quotes = quotes;
        const incomingId = Number(this.route.snapshot.queryParamMap.get('devis'));
        if (quotes.some((quote) => quote.id === incomingId)) this.openQuote(incomingId);
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les devis.';
        this.loading = false;
      },
    });
  }

  statusLabel(status: Quote['status']): string {
    return {
      draft: 'Brouillon',
      sent: 'Envoyé',
      accepted: 'Accepté',
      expired: 'Expiré',
      invoiced: 'Facturé',
    }[status];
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
}
