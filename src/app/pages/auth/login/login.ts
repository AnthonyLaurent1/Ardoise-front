import { Icon } from '../../../shared/icon/icon';
import {Component, inject} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [Icon, RouterLink,ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  submitted = false;
  loading = false;
  errorMessage = '';

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.getRawValue();
    this.loading = true;

    this.authService.login(email, password).subscribe({
      next: () => {
        this.authService.completeLogin().subscribe({
          next: (state) => {
            if (state === 'authenticated') {
              this.router.navigateByUrl('/dashboard');
              return;
            }

            this.errorMessage = 'Impossible de charger votre compte.';
            this.loading = false;
          },
          error: () => {
            this.errorMessage = 'Impossible de charger votre compte.';
            this.loading = false;
          },
        });
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Adresse email ou mot de passe incorrect.';
        this.loading = false;
      },
    });
  }
}
