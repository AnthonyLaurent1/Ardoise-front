import { Icon } from '../../shared/icon/icon';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ElementRef, ViewChild, DestroyRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {QuoteDetail, QuoteLinePayload} from '../../core/quotes/quote.model';
import {QuoteService} from '../../core/quotes/quote.service';
import {AuthService} from '../../core/auth/auth.service';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { CompanyService } from '../../core/company/company.service';
import { supabase } from '../../core/supabase.client';

interface QuotePreviewData {
  reference?: string;
  status?: string;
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
  imports: [Icon, CommonModule, RouterLink],
  templateUrl: './quotes-preview.html',
  styleUrl: './quotes-preview.scss',
})
export class QuotePreview implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly quoteService = inject(QuoteService);
  private readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);
  private readonly destroyRef = inject(DestroyRef);

  preview: QuotePreviewData | null = null;
  loading = true;
  errorMessage = '';
  quoteId: number | null = null;
  logoUrl: string | null = null;
  logoLoading = true;
  emailSent = false;
  emailMessage = '';
  pdfError = '';

  @ViewChild('quoteDocument')
  quoteDocument?: ElementRef<HTMLElement>;

  downloadingPdf = false;

  get statusLabel(): string {
    const status = this.preview?.status ?? 'draft';
    return ({
      draft: 'Brouillon', sent: 'Envoyé', accepted: 'Accepté',
      expired: 'Expiré', invoiced: 'Facturé',
    } as Record<string, string>)[status] ?? status;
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
    this.destroyRef.onDestroy(() => {
      if (this.logoUrl) URL.revokeObjectURL(this.logoUrl);
    });
    void this.loadLogo();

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
      status: quote.status,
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

  private async loadLogo(): Promise<void> {
    try {
      const logo = await this.companyService.downloadLogo();
      if (logo && !this.destroyRef.destroyed) {
        this.logoUrl = URL.createObjectURL(logo);
      }
    } catch {
    } finally {
      this.logoLoading = false;
    }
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

  async exportPdf(mode: 'download' | 'email'): Promise<void> {
    if (!this.quoteDocument || this.downloadingPdf || this.logoLoading) {
      return;
    }

    if (mode === 'email' && (!this.quoteId || this.emailSent)) return;

    this.pdfError = '';
    this.emailMessage = '';

    this.downloadingPdf = true;

    const documentElement = this.quoteDocument.nativeElement;
    documentElement.classList.add('pdf-exporting');
    const logo = documentElement.querySelector<HTMLImageElement>('.company-logo');

    try {
      if (logo) {
        try {
          await logo.decode();
        } catch {
          logo.style.display = 'none';
        }
      }

      const canvas = await html2canvas(documentElement, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });

      const image = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imageHeight = (canvas.height * pageWidth) / canvas.width;

      let remainingHeight = imageHeight;
      let positionY = 0;

      pdf.addImage(image, 'PNG', 0, positionY, pageWidth, imageHeight);
      remainingHeight -= pageHeight;

      while (remainingHeight > 0) {
        positionY -= pageHeight;

        pdf.addPage();
        pdf.addImage(image, 'PNG', 0, positionY, pageWidth, imageHeight);

        remainingHeight -= pageHeight;
      }

      const reference = (this.preview?.reference ?? 'devis').replace(
        /[^a-zA-Z0-9-_]/g,
        '-',
      );

      if (mode === 'download') {
        pdf.save(`${reference}.pdf`);
      } else {
        const pdfBase64 = pdf.output('datauristring').split(',', 2)[1];

        const { data, error } = await supabase.functions.invoke('send-quote-email', {
          body: { quoteId: this.quoteId, pdf: pdfBase64 },
        });

        if (error) {
          const detail = error.context instanceof Response
            ? await error.context.json().catch(() => null)
            : null;
          throw new Error(detail?.message ?? error.message);
        }

        this.emailSent = true;
        if (data?.statusUpdated && this.preview) this.preview.status = 'sent';
        this.emailMessage = data?.statusUpdated
          ? 'Email accepté par Resend. Le devis est marqué comme envoyé.'
          : 'Email accepté par Resend. Vérifie le statut du devis avant toute nouvelle tentative.';
      }
      } catch (error) {
        this.pdfError = error instanceof Error
          ? error.message
          : 'Impossible de terminer l’opération.';
      } finally {
        if (logo) logo.style.removeProperty('display');
        documentElement.classList.remove('pdf-exporting');
        this.downloadingPdf = false;
      }
  }
}
