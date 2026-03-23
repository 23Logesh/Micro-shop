import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { Product } from '../../core/models/models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="animate-fade-in">
      <!-- Header -->
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:28px; flex-wrap:wrap; gap:12px;">
        <div>
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
            <span style="font-size:26px;">📦</span>
            <h1 class="page-title">Products</h1>
          </div>
          <p style="color:#64748b; font-size:13px; margin:0;">Manage your product catalog</p>
        </div>
        <button class="btn-primary" (click)="openModal()">
          ➕ Add Product
        </button>
      </div>

      <!-- Search -->
      <div style="position:relative; margin-bottom:20px;">
        <span style="position:absolute; left:14px; top:50%; transform:translateY(-50%); color:#475569;">🔍</span>
        <input type="text" class="input-field" style="padding-left:42px; max-width:400px;" placeholder="Search products..."
          (input)="onSearch($event)">
      </div>

      <!-- Products Table -->
      <div class="glass-card" style="overflow:hidden;">
        @if (loading()) {
          <div style="padding:40px; text-align:center;">
            <div class="spinner" style="width:36px; height:36px; margin:0 auto 12px;"></div>
            <div style="color:#64748b; font-size:14px;">Loading products...</div>
          </div>
        } @else if (filteredProducts().length === 0) {
          <div class="empty-state">
            <div class="empty-state-icon">📦</div>
            <div style="font-size:16px; font-weight:600; color:#475569; margin-bottom:8px;">No products found</div>
            <div style="font-size:13px; margin-bottom:20px;">{{ products().length === 0 ? 'Start by adding your first product' : 'Try a different search' }}</div>
            @if (products().length === 0) {
              <button class="btn-primary" (click)="openModal()">➕ Add First Product</button>
            }
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (product of filteredProducts(); track product.id) {
                <tr class="animate-fade-in">
                  <td>
                    <span class="badge badge-info">#{{ product.id }}</span>
                  </td>
                  <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                      <div style="width:36px; height:36px; border-radius:10px; background: linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2)); display:flex; align-items:center; justify-content:center; font-size:16px;">
                        📦
                      </div>
                      <div>
                        <div style="font-weight:600; color:#e2e8f0;">{{ product.name }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style="font-weight:700; color:#10b981; font-size:15px;">₹{{ product.price | number:'1.2-2' }}</span>
                  </td>
                  <td>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                      <button class="btn-success" (click)="addToCart(product)" title="Add to Cart">
                        🛒 Cart
                      </button>
                      <button class="btn-secondary" (click)="openModal(product)">
                        ✏️ Edit
                      </button>
                      <button class="btn-danger" (click)="deleteProduct(product)" [disabled]="deleting() === product.id">
                        @if (deleting() === product.id) {
                          <span class="spinner" style="width:14px; height:14px; border-width:2px;"></span>
                        } @else {
                          🗑️ Delete
                        }
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>

          <!-- Summary -->
          <div style="padding:14px 16px; border-top:1px solid rgba(99,102,241,0.1); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span style="font-size:13px; color:#64748b;">{{ filteredProducts().length }} of {{ products().length }} products</span>
            <span style="font-size:13px; color:#64748b;">Avg price: ₹{{ avgPrice() | number:'1.2-2' }}</span>
          </div>
        }
      </div>
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
            <div>
              <h2 style="font-size:18px; font-weight:700; color:#e2e8f0; margin:0 0 4px;">
                {{ editProduct() ? '✏️ Edit Product' : '➕ Add Product' }}
              </h2>
              <p style="font-size:13px; color:#64748b; margin:0;">{{ editProduct() ? 'Update product details' : 'Add a new product to catalog' }}</p>
            </div>
            <button (click)="closeModal()" style="background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.2); color:#f87171; width:32px; height:32px; border-radius:8px; cursor:pointer; font-size:16px;">✕</button>
          </div>

          <form [formGroup]="productForm" (ngSubmit)="saveProduct()">
            <div style="margin-bottom:20px;">
              <label class="form-label">Product Name *</label>
              <input type="text" formControlName="name" class="input-field" placeholder="e.g., iPhone 16 Pro">
              @if (productForm.get('name')?.invalid && productForm.get('name')?.touched) {
                <div class="error-text">⚠ Product name is required (min 2 chars)</div>
              }
            </div>

            <div style="margin-bottom:28px;">
              <label class="form-label">Price (₹) *</label>
              <input type="number" formControlName="price" class="input-field" placeholder="e.g., 999.99" step="0.01" min="0">
              @if (productForm.get('price')?.errors?.['required'] && productForm.get('price')?.touched) {
                <div class="error-text">⚠ Price is required</div>
              }
              @if (productForm.get('price')?.errors?.['min'] && productForm.get('price')?.touched) {
                <div class="error-text">⚠ Price must be positive</div>
              }
            </div>

            <div style="display:flex; gap:10px;">
              <button type="button" class="btn-secondary" (click)="closeModal()" style="flex:1;">Cancel</button>
              <button type="submit" class="btn-primary" [disabled]="productForm.invalid || saving()" style="flex:2; justify-content:center;">
                @if (saving()) {
                  <span class="spinner" style="width:16px; height:16px; border-width:2px;"></span>
                  <span>Saving...</span>
                } @else {
                  <span>{{ editProduct() ? '💾 Update Product' : '➕ Create Product' }}</span>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Confirm delete modal -->
    @if (confirmDelete()) {
      <div class="modal-overlay" (click)="confirmDelete.set(null)">
        <div class="modal-box" style="max-width:380px;" (click)="$event.stopPropagation()">
          <div style="text-align:center; margin-bottom:24px;">
            <div style="font-size:52px; margin-bottom:12px;">⚠️</div>
            <h2 style="font-size:18px; font-weight:700; color:#e2e8f0; margin:0 0 8px;">Delete Product?</h2>
            <p style="font-size:14px; color:#94a3b8; margin:0;">Are you sure you want to delete <strong style="color:#e2e8f0;">{{ confirmDelete()?.name }}</strong>? This cannot be undone.</p>
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn-secondary" (click)="confirmDelete.set(null)" style="flex:1;">Cancel</button>
            <button class="btn-danger" (click)="confirmDeleteAction()" style="flex:1;">🗑️ Delete</button>
          </div>
        </div>
      </div>
    }
  `
})
export class ProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  products = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);
  loading = signal(true);
  saving = signal(false);
  deleting = signal<number | null>(null);
  showModal = signal(false);
  editProduct = signal<Product | null>(null);
  confirmDelete = signal<Product | null>(null);
  searchQuery = '';

  productForm!: FormGroup;

  get avgPrice(): ReturnType<typeof signal<number>> {
    return signal(
      this.products().length
        ? this.products().reduce((s, p) => s + p.price, 0) / this.products().length
        : 0
    );
  }

  ngOnInit() {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      price: [null, [Validators.required, Validators.min(0)]]
    });
    this.loadProducts();
  }

  loadProducts() {
    this.loading.set(true);
    this.productService.getAll().subscribe({
      next: products => {
        this.products.set(products);
        this.applyFilter();
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load products. Is the backend running?');
      }
    });
  }

  onSearch(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value.toLowerCase();
    this.applyFilter();
  }

  applyFilter() {
    const q = this.searchQuery;
    this.filteredProducts.set(
      q ? this.products().filter(p => p.name.toLowerCase().includes(q)) : [...this.products()]
    );
  }

  openModal(product?: Product) {
    this.editProduct.set(product || null);
    this.productForm.reset();
    if (product) {
      this.productForm.patchValue({ name: product.name, price: product.price });
    }
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.editProduct.set(null);
    this.productForm.reset();
  }

  saveProduct() {
    if (this.productForm.invalid) { this.productForm.markAllAsTouched(); return; }
    this.saving.set(true);
    const data: Product = this.productForm.value;
    const edit = this.editProduct();

    const op = edit
      ? this.productService.update(edit.id!, data)
      : this.productService.create(data);

    op.subscribe({
      next: () => {
        this.toast.success(edit ? `"${data.name}" updated successfully!` : `"${data.name}" created successfully!`);
        this.closeModal();
        this.loadProducts();
        this.saving.set(false);
      },
      error: (err: Error) => {
        this.toast.error(err.message);
        this.saving.set(false);
      }
    });
  }

  deleteProduct(product: Product) {
    this.confirmDelete.set(product);
  }

  confirmDeleteAction() {
    const product = this.confirmDelete();
    if (!product) return;
    this.deleting.set(product.id!);
    this.confirmDelete.set(null);
    this.productService.delete(product.id!).subscribe({
      next: () => {
        this.toast.success(`"${product.name}" deleted successfully!`);
        this.loadProducts();
        this.deleting.set(null);
      },
      error: (err: Error) => {
        this.toast.error(err.message);
        this.deleting.set(null);
      }
    });
  }

  addToCart(product: Product) {
    this.cartService.addToCart(product);
    this.toast.success(`${product.name} added to cart! 🛒`);
  }
}
