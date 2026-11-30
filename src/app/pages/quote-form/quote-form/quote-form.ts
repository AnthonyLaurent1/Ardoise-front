import { Icon } from '../../../shared/icon/icon';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {ClientService} from '../../../core/clients/client.service';
import {QuoteService} from '../../../core/quotes/quote.service';
import {QuoteDetail, QuoteLinePayload} from '../../../core/quotes/quote.model';
import {AuthService} from '../../../core/auth/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

interface Client {
  id: number;
  name: string;
  email?: string | null;
}

@Component({
  selector: 'app-quote-form',
  standalone: true,
  imports: [Icon, CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './quote-form.html',
  styleUrl: './quote-form.scss',
})
export class QuoteForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clientService = inject(ClientService);
  private readonly quoteService = inject(QuoteService);
  private readonly authService = inject(AuthService);

  clients: Client[] = [];
  loading = true;
  saving = false;
  errorMessage = '';
  editingId: number | null = null;
  preselectedClientId: number | null = null;
  step = 0;
  issuedDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());

  private readonly formDraftStorageKey = 'ardoise_quote_form_draft';

  readonly quoteForm = this.fb.group({
    clientId: [null as number | null, [Validators.required]],
    paymentTerms: ['Paiement à réception de facture.'],
    validityDays: [30, [Validators.required, Validators.min(1)]],
    lines: this.fb.array([
      this.createLine(),
    ]),
  });

  get isEditMode(): boolean {
    return this.editingId !== null;
  }

  get lines(): FormArray {
    return this.quoteForm.get('lines') as FormArray;
  }

  get selectedClientName(): string {
    return this.clients.find((client) => client.id === this.quoteForm.controls.clientId.value)?.name ?? '';
  }

  get validUntilDate(): string {
    const days = this.quoteForm.controls.validityDays.value;
    return days == null ? '' : new Date(Date.parse(this.issuedDate) + days * 86_400_000).toISOString().slice(0, 10);
  }

  setValidUntilDate(date: string): void {
    const days = (Date.parse(date) - Date.parse(this.issuedDate)) / 86_400_000;
    this.quoteForm.controls.validityDays.setValue(Number.isFinite(days) ? days : null);
  }

  nextStep(): void {
    const controls = this.step === 0
      ? [this.quoteForm.controls.clientId, this.quoteForm.controls.validityDays]
      : [this.lines];
    controls.forEach((control) => control.markAllAsTouched());
    if (controls.some((control) => control.invalid)) {
      this.errorMessage = this.step === 0
        ? 'Choisis un client et renseigne une durée de validité.'
        : 'Complète la désignation et les montants de chaque prestation.';
      return;
    }
    this.errorMessage = '';
    this.step += 1;
  }

  previousStep(): void {
    this.errorMessage = '';
    this.step -= 1;
  }

  getLineTotal(line: AbstractControl): number {
    const quantity = Number(line.get('quantity')?.value ?? 0);
    const unitPrice = Number(line.get('unitPrice')?.value ?? 0);

    return quantity * unitPrice;
  }

  get totalHt(): number {
    return this.lines.controls.reduce((total, control) => {
      const quantity = Number(control.get('quantity')?.value ?? 0);
      const unitPrice = Number(control.get('unitPrice')?.value ?? 0);

      return total + quantity * unitPrice;
    }, 0);
  }

  get totalTax(): number {
    return this.lines.controls.reduce((total, control) => {
      const quantity = Number(control.get('quantity')?.value ?? 0);
      const unitPrice = Number(control.get('unitPrice')?.value ?? 0);
      const vatRate = Number(control.get('vatRate')?.value ?? 0);

      return total + quantity * unitPrice * (vatRate / 100);
    }, 0);
  }

  get totalTtc(): number {
    return this.totalHt + this.totalTax;
  }

  ngOnInit(): void {
    const routeId = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isFinite(routeId) && routeId > 0) {
      this.editingId = routeId;
    }

    const queryClientId = Number(
      this.route.snapshot.queryParamMap.get('clientId'),
    );

    if (
      this.editingId === null &&
      Number.isInteger(queryClientId) &&
      queryClientId > 0
    ) {
      this.preselectedClientId = queryClientId;
    }

    this.loadClients();
  }

  addLine(): void {
    this.lines.push(this.createLine());
  }

  removeLine(index: number): void {
    if (this.lines.length <= 1) {
      return;
    }

    this.lines.removeAt(index);
  }

  save(): void {
    this.errorMessage = '';

    if (this.quoteForm.invalid) {
      this.quoteForm.markAllAsTouched();
      return;
    }

    const payload = this.getPayload();

    if (!payload) {
      return;
    }

    this.saving = true;

    if (this.editingId !== null) {
      this.quoteService.update(this.editingId, payload).subscribe({
        next: () => {
          this.saving = false;
          sessionStorage.removeItem(this.formDraftStorageKey);
          this.router.navigate(['/devis']);
        },
        error: (error: HttpErrorResponse) => {
          this.handleSaveError(error);
        },
      });

      return;
    }

    this.quoteService.create(payload).subscribe({
      next: () => {
        this.saving = false;
        sessionStorage.removeItem(this.formDraftStorageKey);
        this.router.navigate(['/devis']);
      },
      error: (error: HttpErrorResponse) => {
        this.handleSaveError(error);
      },
    });
  }

  private handleSaveError(error: HttpErrorResponse): void {
    this.saving = false;

    this.errorMessage =
      error.error?.message ??
      'Impossible d’enregistrer le devis. Réessaie dans quelques instants.';
  }

  preview(): void {
    this.errorMessage = '';

    this.quoteForm.markAllAsTouched();
    this.quoteForm.updateValueAndValidity();

    if (this.quoteForm.invalid) {
      this.errorMessage =
        'Complète le client et toutes les lignes du devis avant de prévisualiser.';
      return;
    }

    const payload = this.getPayload();

    if (!payload) {
      this.errorMessage = 'Sélectionne un client avant de prévisualiser.';
      return;
    }

    const client = this.clients.find(
      (currentClient) =>
        Number(currentClient.id) === Number(payload.clientId),
    );

    if (!client) {
      this.errorMessage =
        'Le client sélectionné est introuvable. Recharge la page et réessaie.';
      return;
    }

    const company = this.authService.currentSession?.company;

    sessionStorage.setItem(
      this.formDraftStorageKey,
      JSON.stringify(payload),
    );

    sessionStorage.setItem(
      'ardoise_quote_preview',
      JSON.stringify({
        client,
        company: {
          name: company?.name ?? 'Votre entreprise',
          address: company?.address ?? null,
          postalCode: company?.postalCode ?? null,
          city: company?.city ?? null,
        },
        paymentTerms: payload.paymentTerms,
        validityDays: payload.validityDays,
        lines: payload.lines,
      }),
    );

    this.router.navigateByUrl('/devis/previsualisation');
  }

  formatAmount(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  }

  private loadClients(): void {
    this.loading = true;

    this.clientService.list().subscribe({
      next: (clients) => {
        this.clients = clients;
        this.loading = false;

        if (this.editingId !== null) {
          this.loadQuote(this.editingId);
          return;
        }

        this.restoreUnsavedDraft();

        if (
          this.preselectedClientId !== null &&
          this.clients.some((client) => client.id === this.preselectedClientId)
        ) {
          this.quoteForm.patchValue({
            clientId: this.preselectedClientId,
          });
        }
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Impossible de charger la liste des clients.';
      },
    });
  }

  private restoreUnsavedDraft(): void {
    const savedDraft = sessionStorage.getItem(this.formDraftStorageKey);

    if (!savedDraft) {
      return;
    }

    try {
      const draft = JSON.parse(savedDraft) as {
        clientId: number;
        paymentTerms: string;
        validityDays: number;
        lines: QuoteLinePayload[];
      };

      this.quoteForm.patchValue({
        clientId: draft.clientId,
        paymentTerms: draft.paymentTerms ?? '',
        validityDays: draft.validityDays ?? 30,
      });

      this.lines.clear();

      draft.lines.forEach((line) => {
        this.lines.push(this.createLine(line));
      });

      if (this.lines.length === 0) {
        this.lines.push(this.createLine());
      }
    } catch {
      sessionStorage.removeItem(this.formDraftStorageKey);
    }
  }

  private loadQuote(id: number): void {
    this.loading = true;

    this.quoteService.get(id).subscribe({
      next: (quote: QuoteDetail) => {
        if (quote.status !== 'draft') {
          this.errorMessage = 'Seuls les devis en brouillon peuvent être modifiés.';
          this.router.navigate(['/devis']);
          return;
        }

        this.issuedDate = quote.issuedAt.slice(0, 10);
        this.quoteForm.patchValue({
          clientId: quote.client.id,
          paymentTerms: quote.paymentTerms ?? '',
          validityDays: quote.validityDays,
        });

        this.lines.clear();

        quote.lines.forEach((line) => {
          this.lines.push(this.createLine(line));
        });

        if (this.lines.length === 0) {
          this.lines.push(this.createLine());
        }

        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Impossible de charger ce devis.';
      },
    });
  }

  private getPayload(): {
    clientId: number;
    paymentTerms: string;
    validityDays: number;
    lines: QuoteLinePayload[];
  } | null {
    const rawValue = this.quoteForm.getRawValue();

    if (rawValue.clientId === null || rawValue.clientId === undefined) {
      return null;
    }

    const lines: QuoteLinePayload[] = this.lines.controls.map((control) => {
      const line = control.getRawValue() as QuoteLinePayload;

      return {
        description: String(line.description ?? '').trim(),
        quantity: Number(line.quantity ?? 0),
        unitPrice: Number(line.unitPrice ?? 0),
        vatRate: Number(line.vatRate ?? 0),
      };
    });

    return {
      clientId: rawValue.clientId,
      paymentTerms: rawValue.paymentTerms ?? '',
      validityDays: Number(rawValue.validityDays ?? 30),
      lines,
    };
  }

  private createLine(line?: Partial<QuoteLinePayload>): FormGroup {
    return this.fb.group({
      description: [line?.description ?? '', [Validators.required]],
      quantity: [
        line?.quantity ?? 1,
        [Validators.required, Validators.min(0.01)],
      ],
      unitPrice: [
        line?.unitPrice ?? 0,
        [Validators.required, Validators.min(0)],
      ],
      vatRate: [
        line?.vatRate ?? 20,
        [Validators.required, Validators.min(0)],
      ],
    });
  }
}
