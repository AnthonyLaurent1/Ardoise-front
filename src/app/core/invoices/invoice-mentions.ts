import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Client } from '../clients/client.model';

export const operationLabels = {
  goods: 'Livraison de biens',
  services: 'Prestations de services',
  mixed: 'Livraison de biens et prestations de services',
} as const;

export type InvoiceOperationType = keyof typeof operationLabels;

export function createInvoiceMentionsForm() {
  return new FormGroup({
    operationType: new FormControl<InvoiceOperationType | ''>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    deliveryAddress: new FormControl('', { nonNullable: true }),
  });
}

export function customerSiren(client: Client | null): string | null {
  const siret = client?.siret?.replace(/\s/g, '') ?? '';
  return client?.type === 'business' && /^[0-9]{14}$/.test(siret)
    ? siret.slice(0, 9)
    : null;
}
