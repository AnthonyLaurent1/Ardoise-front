import { Icon } from '../../shared/icon/icon';
import {Component, inject, OnInit} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../core/auth/auth.service';
import {CompanyService} from '../../core/company/company.service';
import {Router} from '@angular/router';

@Component({
  selector: 'app-parametres',
  imports: [Icon, 
    ReactiveFormsModule
  ],
  templateUrl: './parametres.html',
  styleUrl: './parametres.scss',
})
export class Parametres implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);
  private readonly router = inject(Router);

  loading = true;
  saving = false;
  loggingOut = false;

  logout(): void {
    if (this.loggingOut) return;
    this.loggingOut = true;
    this.authService.logout().subscribe({
      next: () => this.router.navigateByUrl('/connexion'),
      error: () => this.router.navigateByUrl('/connexion'),
    });
  }
  successMessage = '';
  errorMessage = '';
  logoUrl: string | null = null;
  logoUploading = false;
  logoMessage = '';
  logoError = '';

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
    vatOnDebits: [false],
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
          vatOnDebits: company.vatOnDebits ?? false,
        });

        this.authService.updateCurrentCompany(company);
        this.loadLogo();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les paramètres.';
        this.loading = false;
      },
    });
  }

    async onLogoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || this.logoUploading) return;

    this.logoUploading = true;
    this.logoMessage = '';
    this.logoError = '';

    try {
      await this.companyService.uploadLogo(file);
      this.logoMessage = 'Logo enregistré.';
      await this.loadLogo();
    } catch (error) {
      this.logoError = error instanceof Error
        ? error.message
        : 'Impossible d’enregistrer le logo.';
    } finally {
      this.logoUploading = false;
      input.value = '';
    }
  }

  private async loadLogo(): Promise<void> {
    try {
      this.logoUrl = await this.companyService.getLogoUrl();
    } catch {
      this.logoError = 'Impossible de charger l’aperçu du logo.';
    }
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
