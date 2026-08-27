import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import {environment} from '../../../environment';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);

  const publicAuthUrls = [
    `${environment.apiUrl}/auth/login`,
    `${environment.apiUrl}/auth/register`,
  ];

  const isPublicAuthRequest = publicAuthUrls.includes(request.url);

  if (
    isPublicAuthRequest ||
    !request.url.startsWith(environment.apiUrl) ||
    !authService.token
  ) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: {
        Authorization: `Bearer ${authService.token}`,
      },
    }),
  );
};
