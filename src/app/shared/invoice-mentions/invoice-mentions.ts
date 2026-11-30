import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Client } from '../../core/clients/client.model';
import {
  createInvoiceMentionsForm,
  customerSiren,
  operationLabels,
} from '../../core/invoices/invoice-mentions';

@Component({
  selector: 'app-invoice-mentions',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './invoice-mentions.html',
})
export class InvoiceMentions {
  readonly form = input.required<ReturnType<typeof createInvoiceMentionsForm>>();
  readonly client = input.required<Client | null>();
  readonly vatOnDebits = input(false);
  readonly operationLabels = operationLabels;
  readonly customerSiren = customerSiren;
}
