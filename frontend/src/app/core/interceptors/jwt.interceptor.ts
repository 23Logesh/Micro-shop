import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { Router } from '@angular/router';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);
  const router = inject(Router);

  const token = authService.getToken();
  const cloned = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(cloned).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 || err.status === 403) {
        toastService.error('Session expired. Please login again.');
        authService.logout();
        router.navigate(['/login']);
      } else if (err.status === 0) {
        toastService.error('Cannot connect to server. Is the backend running?');
      } else if (err.status === 404) {
        toastService.error('Resource not found.');
      } else if (err.status >= 500) {
        toastService.error('Server error. Please try again later.');
      }
      return throwError(() => err);
    })
  );
};
