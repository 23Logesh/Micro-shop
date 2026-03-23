import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Product } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly API = 'http://localhost:8080/api/products';
  private http = inject(HttpClient);

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.API).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Failed to fetch products')))
    );
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.API}/${id}`).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Product not found')))
    );
  }

  create(product: Product): Observable<Product> {
    return this.http.post<Product>(this.API, product).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Failed to create product')))
    );
  }

  update(id: number, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.API}/${id}`, product).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Failed to update product')))
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Failed to delete product')))
    );
  }
}
