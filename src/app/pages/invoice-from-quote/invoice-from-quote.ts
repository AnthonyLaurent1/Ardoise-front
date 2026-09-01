import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InvoiceService } from '../../core/invoices/invoice.service';
import { QuoteDetail } from '../../core/quotes/quote.model';
import { QuoteService } from '../../core/quotes/quote.service';

@Component({
  selector: 'app-invoice-from-quote',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './invoice-from-quote.html',
  styleUrl: './invoice-from-quote.scss',
})
export class InvoiceFromQuote implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly quoteService = inject(QuoteService);
  private readonly invoiceService = inject(InvoiceService);

  quote: QuoteDetail | null = null;
  loading = true;
  saving = false;
  errorMessage = '';

  readonly invoiceForm = this.fb.nonNullable.group({
    issuedAt: [this.today(), Validators.required],
    dueAt: [this.addDays(30), Validators.required],
    paymentTerms: [''],
  });

  ngOnInit(): void {
    const quoteId = Number(this.route.snapshot.paramMap.get('quoteId'));

    if (!Number.isInteger(quoteId) || quoteId <= 0) {
      this.errorMessage = 'Devis introuvable.';
      this.loading = false;
      return;
    }

    this.quoteService.get(quoteId).subscribe({
      next: (quote) => {
        if (quote.status !== 'accepted') {
          this.errorMessage =
            'Seul un devis accepté peut être transformé en facture.';
          this.loading = false;
          return;
        }

        this.quote = quote;

        this.invoiceForm.patchValue({
          dueAt: this.addDays(quote.validityDays || 30),
          paymentTerms: quote.paymentTerms ?? '',
        });

        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger ce devis.';
        this.loading = false;
      },
    });
  }

  save(status: 'draft' | 'sent'): void {
    if (!this.quote || this.saving) {
      return;
    }

    if (this.invoiceForm.invalid) {
      this.invoiceForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const values = this.invoiceForm.getRawValue();

    this.invoiceService
      .createFromQuote({
        quoteId: this.quote.id,
        status,
        issuedAt: values.issuedAt,
        dueAt: values.dueAt,
        paymentTerms: values.paymentTerms,
      })
      .subscribe({
        next: () => {
          this.router.navigate(['/factures']);
        },
        error: (error: HttpErrorResponse) => {
          this.saving = false;
          this.errorMessage =
            error.error?.message ?? 'Impossible de créer la facture.';
        },
      });
  }

  clientInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }

  formatAmount(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat('fr-FR').format(new Date(value));
  }

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private addDays(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);

    return date.toISOString().slice(0, 10);
  }
}
