import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {QuoteDetail, QuoteLinePayload} from '../../core/quotes/quote.model';
import {QuoteService} from '../../core/quotes/quote.service';
import {AuthService} from '../../core/auth/auth.service';

interface QuotePreviewData {
  reference?: string;
  issuedAt?: string;
  client: {
    id?: number;
    name: string;
    email?: string | null;
    address?: string | null;
    postalCode?: string | null;
    city?: string | null;
  };
  company?: {
    name?: string;
    address?: string | null;
    postalCode?: string | null;
    city?: string | null;
  };
  paymentTerms?: string | null;
  validityDays?: number;
  lines: QuoteLinePayload[];
}

@Component({
  selector: 'app-quote-preview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './quotes-preview.html',
  styleUrl: './quotes-preview.scss',
})
export class QuotePreview implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly quoteService = inject(QuoteService);
  private readonly authService = inject(AuthService);

  preview: QuotePreviewData | null = null;
  loading = true;
  errorMessage = '';
  quoteId: number | null = null;

  get companyInitials(): string {
    const name = this.preview?.company?.name ?? 'A';
    return name.slice(0, 2).toUpperCase();
  }

  get totalHt(): number {
    return (this.preview?.lines ?? []).reduce(
      (total, line) => total + line.quantity * line.unitPrice,
      0,
    );
  }

  get totalTax(): number {
    return (this.preview?.lines ?? []).reduce(
      (total, line) =>
        total + line.quantity * line.unitPrice * (line.vatRate / 100),
      0,
    );
  }

  get totalTtc(): number {
    return this.totalHt + this.totalTax;
  }

  get issuedAt(): Date {
    return this.preview?.issuedAt ? new Date(this.preview.issuedAt) : new Date();
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isFinite(id) && id > 0) {
      this.quoteId = id;
      this.loadSavedQuote(id);
      return;
    }

    this.preview = this.getSessionPreview();
    this.loading = false;

    if (!this.preview) {
      this.router.navigate(['/devis/nouveau']);
    }
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }

  private loadSavedQuote(id: number): void {
    this.quoteService.get(id).subscribe({
      next: (quote) => {
        this.preview = this.toPreview(quote);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Impossible de charger ce devis.';
      },
    });
  }

  private toPreview(quote: QuoteDetail): QuotePreviewData {
    const company = this.authService.currentSession?.company;

    return {
      reference: quote.reference,
      issuedAt: quote.issuedAt,
      client: quote.client,
      company: {
        name: company?.name,
        address: company?.address,
        postalCode: company?.postalCode,
        city: company?.city,
      },
      paymentTerms: quote.paymentTerms,
      validityDays: quote.validityDays,
      lines: quote.lines,
    };
  }

  private getSessionPreview(): QuotePreviewData | null {
    const rawPreview = sessionStorage.getItem('ardoise_quote_preview');

    if (!rawPreview) {
      return null;
    }

    try {
      return JSON.parse(rawPreview) as QuotePreviewData;
    } catch {
      return null;
    }
  }
}
