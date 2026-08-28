import {Component, inject, OnInit} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../core/auth/auth.service';
import {CompanyService} from '../../core/company/company.service';

@Component({
  selector: 'app-parametres',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './parametres.html',
  styleUrl: './parametres.scss',
})
export class Parametres implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);

  loading = true;
  saving = false;
  successMessage = '';
  errorMessage = '';
  logoFileName = '';

  readonly settingsForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    siret: [''],
    address: [''],
    postalCode: [''],
    city: [''],
    website: [''],
    contactEmail: ['', [Validators.email]],
    phone: [''],
    vatNumber: [''],
    defaultPaymentTerms: [''],
  });

  get accountEmail(): string {
    return this.authService.currentSession?.user.email ?? '';
  }

  ngOnInit(): void {
    this.authService.me().subscribe({
      next: ({ company }) => {
        this.settingsForm.patchValue({
          name: company.name ?? '',
          siret: company.siret ?? '',
          address: company.address ?? '',
          postalCode: company.postalCode ?? '',
          city: company.city ?? '',
          website: company.website ?? '',
          contactEmail: company.contactEmail ?? '',
          phone: company.phone ?? '',
          vatNumber: company.vatNumber ?? '',
          defaultPaymentTerms: company.defaultPaymentTerms ?? '',
        });

        this.authService.updateCurrentCompany(company);
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les paramètres.';
        this.loading = false;
      },
    });
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.logoFileName = input.files?.[0]?.name ?? '';
  }

  save(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.settingsForm.invalid) {
      this.settingsForm.markAllAsTouched();
      this.errorMessage = 'Vérifiez les informations renseignées.';
      return;
    }

    this.saving = true;

    this.companyService
      .updateMyCompany(this.settingsForm.getRawValue())
      .subscribe({
        next: (company) => {
          this.authService.updateCurrentCompany(company);
          this.successMessage = 'Paramètres enregistrés.';
          this.saving = false;
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message ||
            'Impossible d’enregistrer les paramètres.';
          this.saving = false;
        },
      });
  }
}
