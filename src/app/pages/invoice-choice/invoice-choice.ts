import { Icon } from '../../shared/icon/icon';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Quote } from '../../core/quotes/quote.model';
import { QuoteService } from '../../core/quotes/quote.service';

@Component({
  selector: 'app-invoice-choice',
  imports: [Icon, RouterLink],
  templateUrl: './invoice-choice.html',
  styleUrl: './invoice-choice.scss',
})
export class InvoiceChoice implements OnInit {
  private readonly quoteService = inject(QuoteService);

  quotes: Quote[] = [];
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.quoteService.list().subscribe({
      next: (quotes) => {
        this.quotes = quotes.filter((quote) => quote.status === 'accepted');
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les devis acceptés.';
        this.loading = false;
      },
    });
  }

  formatAmount(amount: string): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(Number(amount));
  }
}
