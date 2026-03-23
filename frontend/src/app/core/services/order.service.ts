import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Order, OrderRequestDTO } from '../models/models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly API = 'http://localhost:8080/api/orders';
  private http = inject(HttpClient);

  getAll(): Observable<Order[]> {
    return this.http.get<Order[]>(this.API).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Failed to fetch orders')))
    );
  }

  getById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.API}/${id}`).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Order not found')))
    );
  }

  create(order: OrderRequestDTO): Observable<Order> {
    return this.http.post<Order>(this.API, order).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Failed to create order')))
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      catchError(err => throwError(() => new Error(err.error?.message || 'Failed to delete order')))
    );
  }
}
