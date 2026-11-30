import { Icon } from '../../shared/icon/icon';
import {Component, inject, OnInit} from '@angular/core';
import {ClientService} from '../../core/clients/client.service';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {Client, ClientType} from '../../core/clients/client.model';
import {ActivatedRoute, RouterLink} from '@angular/router';

@Component({
  selector: 'app-clients',
  imports: [Icon, ReactiveFormsModule, RouterLink],
  templateUrl: './clients.html',
  styleUrl: './clients.scss',
})
export class Clients implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly clientService = inject(ClientService);
  private readonly route = inject(ActivatedRoute);

  clients: Client[] = [];
  search = '';
  selectedType: 'all' | ClientType = 'all';
  loading = true;
  saving = false;
  errorMessage = '';
  showModal = false;
  editingClient: Client | null = null;

  readonly clientForm = this.fb.nonNullable.group({
    type: ['individual' as ClientType, [Validators.required]],
    name: ['', [Validators.required]],
    contactName: [''],
    email: ['', [Validators.email]],
    phone: [''],
    address: [''],
    postalCode: [''],
    city: [''],
    siret: [''],
    vatNumber: [''],
  });

  get filteredClients(): Client[] {
    const search = this.search.toLowerCase().trim();

    return this.clients.filter((client) => {
      const matchesType =
        this.selectedType === 'all' || client.type === this.selectedType;

      const matchesSearch =
        !search ||
        `${client.name} ${client.email ?? ''} ${client.phone ?? ''}`
          .toLowerCase()
          .includes(search);

      return matchesType && matchesSearch;
    });
  }

  ngOnInit(): void {
    this.load();
    const editId = Number(this.route.snapshot.queryParamMap.get('modifier'));
    if (Number.isInteger(editId) && editId > 0) {
      this.clientService.get(editId).subscribe({
        next: (client) => this.openEdit(client),
        error: () => { this.errorMessage = 'Impossible de charger ce client.'; },
      });
    }
    this.clientForm.controls.type.valueChanges.subscribe(() => {
      this.updateBusinessValidators();
    });
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';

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

  openCreate(): void {
    this.editingClient = null;
    this.clientForm.reset({
      type: 'individual',
      name: '',
      contactName: '',
      email: '',
      phone: '',
      address: '',
      postalCode: '',
      city: '',
      siret: '',
      vatNumber: '',
    });
    this.showModal = true;
    this.updateBusinessValidators();
  }

  openEdit(client: Client): void {
    this.editingClient = client;
    this.clientForm.reset({
      type: client.type,
      name: client.name,
      contactName: client.contactName ?? '',
      email: client.email ?? '',
      phone: client.phone ?? '',
      address: client.address ?? '',
      postalCode: client.postalCode ?? '',
      city: client.city ?? '',
      siret: client.siret ?? '',
      vatNumber: client.vatNumber ?? '',
    });
    this.showModal = true;
    this.updateBusinessValidators();
  }

  closeModal(): void {
    if (!this.saving) {
      this.showModal = false;
    }
  }

  save(): void {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      this.errorMessage = 'Vérifie le nom, l’adresse email et le SIRET du client.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const request = this.editingClient
      ? this.clientService.update(
        this.editingClient.id,
        this.clientForm.getRawValue(),
      )
      : this.clientService.create(this.clientForm.getRawValue());

    request.subscribe({
      next: () => {
        this.showModal = false;
        this.saving = false;
        this.load();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Impossible d’enregistrer le client.';
        this.saving = false;
      },
    });
  }

  updateBusinessValidators(): void {
    const isBusiness = this.clientForm.controls.type.value === 'business';
    const siretControl = this.clientForm.controls.siret;

    if (isBusiness) {
      siretControl.setValidators([
        Validators.required,
        Validators.pattern(/^\d{14}$/),
      ]);
    } else {
      siretControl.clearValidators();
      siretControl.setValue('');
      this.clientForm.controls.vatNumber.setValue('');
    }

    siretControl.updateValueAndValidity();
  }
}
