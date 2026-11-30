import { Icon } from '../../shared/icon/icon';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { Client } from '../../core/clients/client.model';
import { ClientService } from '../../core/clients/client.service';
import { createInvoiceMentionsForm, customerSiren } from '../../core/invoices/invoice-mentions';
import { InvoiceLinePayload } from '../../core/invoices/invoice.model';
import { InvoiceService } from '../../core/invoices/invoice.service';
import { InvoiceMentions } from '../../shared/invoice-mentions/invoice-mentions';

@Component({
  selector: 'app-invoice-form',
  imports: [Icon, CommonModule, ReactiveFormsModule, RouterLink, InvoiceMentions],
  templateUrl: './invoice-form.html',
  styleUrl: './invoice-form.scss',
})
export class InvoiceForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly clientService = inject(ClientService);
  private readonly invoiceService = inject(InvoiceService);
  private readonly authService = inject(AuthService);

  clients: Client[] = [];
  loading = true;
  saving = false;
  errorMessage = '';
  step = 0;

  readonly invoiceForm = this.fb.group({
    clientId: [null as number | null, Validators.required],
    issuedAt: [this.today(), Validators.required],
    dueAt: [this.addDays(30), Validators.required],
    paymentTerms: ['Paiement à réception de facture.'],
    lines: this.fb.array([this.createLine()]),
    mentions: createInvoiceMentionsForm(),
  });

  get lines(): FormArray {
    return this.invoiceForm.get('lines') as FormArray;
  }

  get selectedClient(): Client | null {
    return this.clients.find((client) => client.id === this.invoiceForm.controls.clientId.value) ?? null;
  }

  get vatOnDebits(): boolean {
    return this.authService.currentSession?.company.vatOnDebits ?? false;
  }

  nextStep(): void {
    const { clientId, issuedAt, dueAt } = this.invoiceForm.controls;
    const controls = this.step === 0 ? [clientId, issuedAt, dueAt] : [this.lines];
    controls.forEach((control) => control.markAllAsTouched());
    if (controls.some((control) => control.invalid)) {
      this.errorMessage = this.step === 0
        ? 'Choisis un client et renseigne les dates.'
        : 'Complète la désignation et les montants de chaque prestation.';
      return;
    }
    if (this.step === 0 && dueAt.value! < issuedAt.value!) {
      this.errorMessage = 'L’échéance doit être égale ou postérieure à la date d’émission.';
      return;
    }
    this.errorMessage = '';
    this.step += 1;
  }

  previousStep(): void {
    this.errorMessage = '';
    this.step -= 1;
  }

  get totalHt(): number {
    return this.lines.controls.reduce(
      (total, line) => total + this.getLineTotal(line),
      0,
    );
  }

  get totalTax(): number {
    return this.lines.controls.reduce((total, line) => {
      const lineTotal = this.getLineTotal(line);
      const vatRate = Number(line.get('vatRate')?.value ?? 0);

      return total + lineTotal * (vatRate / 100);
    }, 0);
  }

  get totalTtc(): number {
    return this.totalHt + this.totalTax;
  }

  ngOnInit(): void {
    this.clientService.list().subscribe({
      next: (clients) => {
        this.clients = clients;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les clients.';
        this.loading = false;
      },
    });
  }

  addLine(): void {
    this.lines.push(this.createLine());
  }

  removeLine(index: number): void {
    if (this.lines.length > 1) {
      this.lines.removeAt(index);
    }
  }

  getLineTotal(line: AbstractControl): number {
    const quantity = Number(line.get('quantity')?.value ?? 0);
    const unitPrice = Number(line.get('unitPrice')?.value ?? 0);

    return quantity * unitPrice;
  }

  formatAmount(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  }

  save(status: 'draft' | 'sent'): void {
    if (this.saving) return;
    this.errorMessage = '';

    if (this.invoiceForm.invalid) {
      this.invoiceForm.markAllAsTouched();
      return;
    }

    const value = this.invoiceForm.getRawValue();
    const client = this.selectedClient;
    const { operationType, deliveryAddress } = value.mentions;

    if (!client || !operationType) return;
    if (client.type === 'business' && !customerSiren(client)) {
      this.errorMessage = 'Renseigne le SIRET du client dans sa fiche avant d’enregistrer.';
      return;
    }

    const lines: InvoiceLinePayload[] = this.lines.controls.map((control) => {
      const line = control.getRawValue() as InvoiceLinePayload;

      return {
        description: String(line.description ?? '').trim(),
        quantity: Number(line.quantity ?? 0),
        unitPrice: Number(line.unitPrice ?? 0),
        vatRate: Number(line.vatRate ?? 0),
      };
    });

    this.saving = true;

    this.invoiceService
      .create({
        clientId: client.id,
        status,
        issuedAt: value.issuedAt ?? this.today(),
        dueAt: value.dueAt ?? this.addDays(30),
        paymentTerms: value.paymentTerms ?? '',
        lines,
        operationType,
        deliveryAddress: operationType === 'services' ? null : deliveryAddress.trim() || null,
      })
      .subscribe({
        next: () => {
          this.router.navigate(['/factures']);
        },
        error: (error) => {
          this.saving = false;
          this.errorMessage =
            error.error?.message ?? 'Impossible d’enregistrer la facture.';
        },
      });
  }

  private createLine(): FormGroup {
    return this.fb.group({
      description: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(0.01)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      vatRate: [20, [Validators.required, Validators.min(0)]],
    });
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
