import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { take } from 'rxjs';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-unknown-route-redirect',
  template: '',
})
export class UnknownRouteRedirect {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    this.authService
      .restoreSession()
      .pipe(take(1))
      .subscribe((state) => {
        this.router.navigateByUrl(
          state === 'unauthenticated' ? '/connexion' : '/dashboard',
          { replaceUrl: true },
        );
      });
  }
}
