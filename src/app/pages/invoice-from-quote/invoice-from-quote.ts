import { Icon } from '../../shared/icon/icon';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map, of, switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Client } from '../../core/clients/client.model';
import { ClientService } from '../../core/clients/client.service';
import { createInvoiceMentionsForm, customerSiren } from '../../core/invoices/invoice-mentions';
import { InvoiceService } from '../../core/invoices/invoice.service';
import { QuoteDetail } from '../../core/quotes/quote.model';
import { QuoteService } from '../../core/quotes/quote.service';
import { InvoiceMentions } from '../../shared/invoice-mentions/invoice-mentions';

@Component({
  selector: 'app-invoice-from-quote',
  imports: [Icon, CommonModule, ReactiveFormsModule, RouterLink, InvoiceMentions],
  templateUrl: './invoice-from-quote.html',
  styleUrl: './invoice-from-quote.scss',
})
export class InvoiceFromQuote implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly quoteService = inject(QuoteService);
  private readonly invoiceService = inject(InvoiceService);
  private readonly clientService = inject(ClientService);
  private readonly authService = inject(AuthService);

  quote: QuoteDetail | null = null;
  client: Client | null = null;
  loading = true;
  saving = false;
  errorMessage = '';
  step = 0;

  readonly invoiceForm = this.fb.nonNullable.group({
    issuedAt: [this.today(), Validators.required],
    dueAt: [this.addDays(30), Validators.required],
    paymentTerms: [''],
    mentions: createInvoiceMentionsForm(),
  });

  get vatOnDebits(): boolean {
    return this.authService.currentSession?.company.vatOnDebits ?? false;
  }

  ngOnInit(): void {
    const quoteId = Number(this.route.snapshot.paramMap.get('quoteId'));

    if (!Number.isInteger(quoteId) || quoteId <= 0) {
      this.errorMessage = 'Devis introuvable.';
      this.loading = false;
      return;
    }

    this.quoteService.get(quoteId).pipe(
      switchMap((quote) => quote.status === 'accepted'
        ? this.clientService.get(quote.client.id).pipe(map((client) => ({ quote, client })))
        : of({ quote, client: null })),
    ).subscribe({
      next: ({ quote, client }) => {
        if (quote.status !== 'accepted') {
          this.errorMessage =
            'Seul un devis accepté peut être transformé en facture.';
          this.loading = false;
          return;
        }

        this.quote = quote;
        this.client = client;

        this.invoiceForm.patchValue({
          dueAt: this.addDays(quote.validityDays || 30),
          paymentTerms: quote.paymentTerms ?? '',
        });

        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger le devis ou sa fiche client.';
        this.loading = false;
      },
    });
  }

  nextStep(): void {
    const { issuedAt, dueAt } = this.invoiceForm.getRawValue();
    if (this.step === 0 && (!issuedAt || !dueAt || dueAt < issuedAt)) {
      this.errorMessage = 'Vérifie les dates. L’échéance doit être égale ou postérieure à la date d’émission.';
      return;
    }
    this.errorMessage = '';
    this.step += 1;
  }

  previousStep(): void {
    this.errorMessage = '';
    this.step -= 1;
  }

  save(status: 'draft' | 'sent'): void {
    if (!this.quote || !this.client || this.saving) {
      return;
    }

    this.errorMessage = '';
    if (this.invoiceForm.invalid) {
      this.invoiceForm.markAllAsTouched();
      return;
    }

    const values = this.invoiceForm.getRawValue();
    const { operationType, deliveryAddress } = values.mentions;
    if (!operationType) return;
    if (this.client.type === 'business' && !customerSiren(this.client)) {
      this.errorMessage = 'Renseigne le SIRET du client dans sa fiche avant d’enregistrer.';
      return;
    }

    this.saving = true;
    this.invoiceService
      .createFromQuote({
        quoteId: this.quote.id,
        status,
        issuedAt: values.issuedAt,
        dueAt: values.dueAt,
        paymentTerms: values.paymentTerms,
        operationType,
        deliveryAddress: operationType === 'services' ? null : deliveryAddress.trim() || null,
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

  formatAmount(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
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
