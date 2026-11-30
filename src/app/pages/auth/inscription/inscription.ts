import { Icon } from '../../../shared/icon/icon';
import {Component, inject} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {AuthService} from '../../../core/auth/auth.service';

@Component({
  selector: 'app-inscription',
  imports: [Icon, ReactiveFormsModule, RouterLink],
  templateUrl: './inscription.html',
  styleUrl: './inscription.scss',
})
export class Inscription {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  submitted = false;
  loading = false;
  errorMessage = '';

  readonly companyForm = this.fb.nonNullable.group({
    accountEmail: ['', [Validators.required, Validators.email]],
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    passwordConfirmation: ['', [Validators.required]],
    name: ['', [Validators.required]],
    siret: [''],
    vatNumber: [''],
    address: [''],
    postalCode: [''],
    city: [''],
    email: ['', [Validators.email]],
    phone: [''],
    website: [''],
    paymentTerms: [''],
  });

  submit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }

    const form = this.companyForm.getRawValue();

    if (form.password !== form.passwordConfirmation) {
      this.errorMessage = 'Les deux mots de passe ne correspondent pas.';
      return;
    }

    this.loading = true;

    this.authService
      .register({
        email: form.accountEmail,
        firstName: form.firstName,
        lastName: form.lastName,
        password: form.password,
        companyName: form.name,
        siret: form.siret,
        vatNumber: form.vatNumber,
        address: form.address,
        postalCode: form.postalCode,
        city: form.city,
        contactEmail: form.email,
        phone: form.phone,
        website: form.website,
        defaultPaymentTerms: form.paymentTerms,
      })
      .subscribe({
        next: () => {
          sessionStorage.setItem(
            'ardoise_pending_verification_email',
            form.accountEmail,
          );
          this.router.navigateByUrl('/verification-email');
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Impossible de créer votre entreprise.';
          this.loading = false;
        },
      });
  }
}
