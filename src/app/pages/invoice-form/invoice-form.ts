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
import { Client } from '../../core/clients/client.model';
import { ClientService } from '../../core/clients/client.service';
import { InvoiceLinePayload } from '../../core/invoices/invoice.model';
import { InvoiceService } from '../../core/invoices/invoice.service';

@Component({
  selector: 'app-invoice-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './invoice-form.html',
  styleUrl: './invoice-form.scss',
})
export class InvoiceForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly clientService = inject(ClientService);
  private readonly invoiceService = inject(InvoiceService);

  clients: Client[] = [];
  loading = true;
  saving = false;
  errorMessage = '';

  readonly invoiceForm = this.fb.group({
    clientId: [null as number | null, Validators.required],
    issuedAt: [this.today(), Validators.required],
    dueAt: [this.addDays(30), Validators.required],
    paymentTerms: ['Paiement à réception de facture.'],
    lines: this.fb.array([this.createLine()]),
  });

  get lines(): FormArray {
    return this.invoiceForm.get('lines') as FormArray;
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
    this.errorMessage = '';

    if (this.invoiceForm.invalid) {
      this.invoiceForm.markAllAsTouched();
      return;
    }

    const value = this.invoiceForm.getRawValue();

    if (value.clientId === null) {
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
        clientId: value.clientId,
        status,
        issuedAt: value.issuedAt ?? this.today(),
        dueAt: value.dueAt ?? this.addDays(30),
        paymentTerms: value.paymentTerms ?? '',
        lines,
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
