import {Component, inject} from '@angular/core';
import {QuoteService} from '../../core/quotes/quote.service';
import {Quote} from '../../core/quotes/quote.model';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-devis',
  imports: [RouterLink],
  templateUrl: './devis.html',
  styleUrl: './devis.scss',
})
export class Devis {
  private readonly quoteService = inject(QuoteService);

  quotes: Quote[] = [];
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.quoteService.list().subscribe({
      next: (quotes) => {
        this.quotes = quotes;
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
