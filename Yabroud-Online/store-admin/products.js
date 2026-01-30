// نظام إدارة المنتجات
class ProductsManager {
    constructor() {
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.currentFilter = 'all';
        this.currentSort = 'newest';
        this.searchQuery = '';
        
        this.init();
    }
    
    async init() {
        await this.loadProducts();
        this.setupEventListeners();
        this.updateSummary();
        this.renderProducts();
    }
    
    async loadProducts() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser || !currentUser.storeId) return;
        
        this.products = await db.getProductsByStore(currentUser.storeId);
        this.filterAndSortProducts();
    }
    
    filterAndSortProducts() {
        let filtered = [...this.products];
        
        // التصفية حسب البحث
        if (this.searchQuery) {
            filtered = filtered.filter(product => 
                product.name.includes(this.searchQuery) ||
                product.description.includes(this.searchQuery) ||
                product.category.includes(this.searchQuery)
            );
        }
        
        // التصفية حسب النوع
        switch (this.currentFilter) {
            case 'available':
                filtered = filtered.filter(p => p.isAvailable && p.stock > 0);
                break;
            case 'outofstock':
                filtered = filtered.filter(p => p.stock === 0);
                break;
            case 'lowstock':
                filtered = filtered.filter(p => p.stock > 0 && p.stock <= (p.lowStock || 10));
                break;
            case 'featured':
                filtered = filtered.filter(p => p.isFeatured);
                break;
        }
        
        // الترتيب
        switch (this.currentSort) {
            case 'newest':
                filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'oldest':
                filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'price-low':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'sales':
                filtered.sort((a, b) => (b.totalSales || 0) - (a.totalSales || 0));
                break;
            case 'name':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }
        
        this.filteredProducts = filtered;
        this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);
        
        // التأكد من أن الصفحة الحالية ضمن النطاق
        if (this.currentPage > this.totalPages && this.totalPages > 0) {
            this.currentPage = this.totalPages;
        }
    }
    
    getCurrentPageProducts() {
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return this.filteredProducts.slice(start, end);
    }
    
    renderProducts() {
        const tableBody = document.getElementById('productsTableBody');
        if (!tableBody) return;
        
        const products = this.getCurrentPageProducts();
        
        tableBody.innerHTML = products.map(product => `
            <tr>
                <td>
                    <div class="product-cell">
                        <div class="product-image-small">
                            ${product.images && product.images.length > 0 
                                ? `<img src="../assets/images/${product.images[0]}" alt="${product.name}">`
                                : `<i class="fas fa-box"></i>`
                            }
                        </div>
                        <div class="product-info-small">
                            <h4>${product.name}</h4>
                            <p class="product-sku">${product.sku || 'بدون رمز'}</p>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="category-badge">${this.getCategoryName(product.category)}</span>
                </td>
                <td>
                    <span class="product-price">${this.formatPrice(product.price)}</span>
                </td>
                <td>
                    <div class="stock-info">
                        <span class="stock-amount ${this.getStockClass(product.stock, product.lowStock)}">
                            ${product.stock}
                        </span>
                        ${product.stock <= (product.lowStock || 10) && product.stock > 0 
                            ? '<span class="stock-warning">!</span>' 
                            : ''
                        }
                    </div>
                </td>
                <td>
                    <span class="status-badge ${product.isAvailable && product.stock > 0 ? 'available' : 'unavailable'}">
                        ${product.isAvailable && product.stock > 0 ? 'متوفر' : 'غير متوفر'}
                    </span>
                </td>
                <td>
                    <span class="sales-count">${product.totalSales || 0}</span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="editProduct(${product.id})" title="تعديل">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn view" onclick="viewProduct(${product.id})" title="عرض">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn duplicate" onclick="duplicateProduct(${product.id})" title="نسخ">
                            <i class="fas fa-copy"></i>
                        </button>
                        <button class="action-btn delete" onclick="confirmDeleteProduct(${product.id})" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        this.renderPagination();
    }
    
    renderPagination() {
        const pageNumbers = document.getElementById('pageNumbers');
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');
        
        if (!pageNumbers || !prevBtn || !nextBtn) return;
        
        // تفعيل/تعطيل أزرار التصفح
        prevBtn.disabled = this.currentPage === 1;
        nextBtn.disabled = this.currentPage === this.totalPages || this.totalPages === 0;
        
        // عرض أرقام الصفحات
        let pagesHtml = '';
        const maxVisiblePages = 5;
        
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        // زر الصفحة الأولى
        if (startPage > 1) {
            pagesHtml += `<button class="page-number" onclick="productsManager.goToPage(1)">1</button>`;
            if (startPage > 2) {
                pagesHtml += `<span class="page-dots">...</span>`;
            }
        }
        
        // أرقام الصفحات
        for (let i = startPage; i <= endPage; i++) {
            pagesHtml += `
                <button class="page-number ${i === this.currentPage ? 'active' : ''}" 
                        onclick="productsManager.goToPage(${i})">
                    ${i}
                </button>
            `;
        }
        
        // زر الصفحة الأخيرة
        if (endPage < this.totalPages) {
            if (endPage < this.totalPages - 1) {
                pagesHtml += `<span class="page-dots">...</span>`;
            }
            pagesHtml += `<button class="page-number" onclick="productsManager.goToPage(${this.totalPages})">${this.totalPages}</button>`;
        }
        
        pageNumbers.innerHTML = pagesHtml;
    }
    
    updateSummary() {
        if (!this.products) return;
        
        const total = this.products.length;
        const available = this.products.filter(p => p.isAvailable && p.stock > 0).length;
        const lowStock = this.products.filter(p => p.stock > 0 && p.stock <= (p.lowStock || 10)).length;
        const outOfStock = this.products.filter(p => p.stock === 0).length;
        
        document.getElementById('totalProductsCount').textContent = total;
        document.getElementById('availableProducts').textContent = available;
        document.getElementById('lowStockProducts').textContent = lowStock;
        document.getElementById('outOfStockProducts').textContent = outOfStock;
    }
    
    setupEventListeners() {
        // مرشحات المنتجات
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                this.currentFilter = btn.dataset.filter;
                this.currentPage = 1;
                this.filterAndSortProducts();
                this.renderProducts();
            });
        });
        
        // خيارات الترتيب
        const sortSelect = document.getElementById('sortProducts');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.filterAndSortProducts();
                this.renderProducts();
            });
        }
        
        // البحث
        const searchInput = document.getElementById('searchProducts');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.currentPage = 1;
                this.filterAndSortProducts();
                this.renderProducts();
            });
        }
        
        // التصفح
        document.getElementById('prevPage')?.addEventListener('click', () => {
            if (this.currentPage > 1) {
                this.currentPage--;
                this.renderProducts();
            }
        });
        
        document.getElementById('nextPage')?.addEventListener('click', () => {
            if (this.currentPage < this.totalPages) {
                this.currentPage++;
                this.renderProducts();
            }
        });
        
        // نموذج تعديل المنتج
        const editForm = document.getElementById('editProductForm');
        if (editForm) {
            editForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.updateProduct();
            });
        }
        
        // زر حذف المنتج
        const deleteBtn = document.getElementById('deleteProductBtn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', async () => {
                const productId = document.getElementById('editProductId').value;
                await this.deleteProduct(productId);
            });
        }
    }
    
    goToPage(page) {
        this.currentPage = page;
        this.renderProducts();
    }
    
    async updateProduct() {
        try {
            const productId = parseInt(document.getElementById('editProductId').value);
            const updates = {
                name: document.getElementById('editProductName').value,
                price: parseInt(document.getElementById('editProductPrice').value),
                category: document.getElementById('editProductCategory').value,
                stock: parseInt(document.getElementById('editProductStock').value),
                description: document.getElementById('editProductDescription').value,
                isAvailable: document.getElementById('editProductAvailable').checked,
                isFeatured: document.getElementById('editProductFeatured').checked,
                updatedAt: new Date().toISOString()
            };
            
            await db.updateProduct(productId, updates);
            
            // تحديث القائمة المحلية
            const index = this.products.findIndex(p => p.id === productId);
            if (index !== -1) {
                this.products[index] = { ...this.products[index], ...updates };
            }
            
            closeEditProductModal();
            this.filterAndSortProducts();
            this.renderProducts();
            this.updateSummary();
            
            this.showNotification('تم تحديث المنتج بنجاح', 'success');
            
        } catch (error) {
            console.error('Error updating product:', error);
            this.showNotification('حدث خطأ أثناء تحديث المنتج', 'error');
        }
    }
    
    async deleteProduct(productId) {
        if (!confirm('هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء.')) {
            return;
        }
        
        try {
            await db.deleteProduct(productId);
            
            // إزالة المنتج من القائمة المحلية
            this.products = this.products.filter(p => p.id !== productId);
            
            closeEditProductModal();
            this.filterAndSortProducts();
            this.renderProducts();
            this.updateSummary();
            
            this.showNotification('تم حذف المنتج بنجاح', 'success');
            
        } catch (error) {
            console.error('Error deleting product:', error);
            this.showNotification('حدث خطأ أثناء حذف المنتج', 'error');
        }
    }
    
    async duplicateProduct(productId) {
        try {
            const product = this.products.find(p => p.id === productId);
            if (!product) return;
            
            const duplicatedProduct = {
                ...product,
                id: null,
                name: `${product.name} (نسخة)`,
                sku: product.sku ? `${product.sku}-COPY` : undefined,
                totalSales: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            delete duplicatedProduct.id;
            
            const newProduct = await db.createProduct(duplicatedProduct);
            
            // إضافة المنتج للقائمة المحلية
            this.products.push(newProduct);
            
            this.filterAndSortProducts();
            this.renderProducts();
            this.updateSummary();
            
            this.showNotification('تم نسخ المنتج بنجاح', 'success');
            
        } catch (error) {
            console.error('Error duplicating product:', error);
            this.showNotification('حدث خطأ أثناء نسخ المنتج', 'error');
        }
    }
    
    // دوال مساعدة
    getCategoryName(categoryId) {
        const categories = {
            'rice': 'أرز',
            'sugar': 'سكر',
            'oil': 'زيت',
            'canned': 'معلبات',
            'drinks': 'مشروبات',
            'snacks': 'مقبلات',
            'cleaning': 'مواد تنظيف',
            'dairy': 'ألبان',
            'meat': 'لحوم',
            'vegetables': 'خضار'
        };
        
        return categories[categoryId] || categoryId;
    }
    
    getStockClass(stock, lowStock = 10) {
        if (stock === 0) return 'out-of-stock';
        if (stock <= lowStock) return 'low-stock';
        return 'in-stock';
    }
    
    formatPrice(price) {
        if (price >= 1000000) {
            return (price / 1000000).toFixed(2) + ' مليون';
        } else if (price >= 1000) {
            return (price / 1000).toFixed(1) + ' ألف';
        }
        return price.toLocaleString('ar-SY') + ' ل.س';
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `store-notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 3000);
    }
}

// تهيئة مدير المنتجات
let productsManager = null;
document.addEventListener('DOMContentLoaded', async () => {
    productsManager = new ProductsManager();
    window.productsManager = productsManager;
});

// دوال عامة
async function editProduct(productId) {
    try {
        const product = await db.getProductById(productId);
        if (!product) return;
        
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editProductName').value = product.name;
        document.getElementById('editProductPrice').value = product.price;
        document.getElementById('editProductStock').value = product.stock;
        document.getElementById('editProductDescription').value = product.description || '';
        document.getElementById('editProductAvailable').checked = product.isAvailable;
        document.getElementById('editProductFeatured').checked = product.isFeatured || false;
        
        // تعبئة خيارات التصنيف
        const categorySelect = document.getElementById('editProductCategory');
        if (categorySelect) {
            categorySelect.innerHTML = `
                <option value="">اختر التصنيف</option>
                <option value="rice" ${product.category === 'rice' ? 'selected' : ''}>أرز</option>
                <option value="sugar" ${product.category === 'sugar' ? 'selected' : ''}>سكر</option>
                <option value="oil" ${product.category === 'oil' ? 'selected' : ''}>زيت</option>
                <option value="canned" ${product.category === 'canned' ? 'selected' : ''}>معلبات</option>
                <option value="drinks" ${product.category === 'drinks' ? 'selected' : ''}>مشروبات</option>
                <option value="snacks" ${product.category === 'snacks' ? 'selected' : ''}>مقبلات</option>
                <option value="cleaning" ${product.category === 'cleaning' ? 'selected' : ''}>مواد تنظيف</option>
                <option value="dairy" ${product.category === 'dairy' ? 'selected' : ''}>ألبان</option>
                <option value="meat" ${product.category === 'meat' ? 'selected' : ''}>لحوم</option>
                <option value="vegetables" ${product.category === 'vegetables' ? 'selected' : ''}>خضار</option>
            `;
        }
        
        document.getElementById('editProductModal').classList.add('show');
        
    } catch (error) {
        console.error('Error loading product for edit:', error);
        alert('حدث خطأ أثناء تحميل بيانات المنتج');
    }
}

function viewProduct(productId) {
    window.open(`../product.html?id=${productId}`, '_blank');
}

function confirmDeleteProduct(productId) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء.')) {
        if (productsManager) {
            productsManager.deleteProduct(productId);
        }
    }
}

function closeEditProductModal() {
    document.getElementById('editProductModal').classList.remove('show');
}

// CSS الخاص بصفحة المنتجات
const productsStyles = `
    .filters-section {
        background: white;
        border-radius: var(--radius);
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
        box-shadow: var(--shadow);
    }
    
    .filter-buttons {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
    }
    
    .filter-buttons button {
        padding: 0.5rem 1rem;
        border: 1px solid var(--border);
        background: white;
        border-radius: 20px;
        cursor: pointer;
        font-size: 0.9rem;
        transition: var(--transition);
    }
    
    .filter-buttons button:hover {
        border-color: var(--primary);
        color: var(--primary);
    }
    
    .filter-buttons button.active {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
    }
    
    .sort-options select {
        padding: 0.5rem 1rem;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        font-family: 'Cairo', sans-serif;
        font-size: 0.9rem;
    }
    
    .search-box {
        display: flex;
        gap: 0;
    }
    
    .search-box input {
        padding: 0.5rem 1rem;
        border: 1px solid var(--border);
        border-radius: var(--radius) 0 0 var(--radius);
        border-left: none;
    }
    
    .search-box button {
        background: var(--light);
        border: 1px solid var(--border);
        border-radius: 0 var(--radius) var(--radius) 0;
        padding: 0.5rem 1rem;
        cursor: pointer;
        color: var(--gray);
    }
    
    .products-management {
        background: white;
        border-radius: var(--radius);
        padding: 1.5rem;
        box-shadow: var(--shadow);
    }
    
    .products-summary {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
    }
    
    .summary-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        transition: var(--transition);
    }
    
    .summary-item:hover {
        border-color: var(--primary);
        transform: translateY(-2px);
    }
    
    .summary-item i {
        font-size: 2rem;
        color: var(--primary);
    }
    
    .summary-item h3 {
        font-size: 1.5rem;
        margin-bottom: 0.3rem;
        color: var(--dark);
    }
    
    .summary-item p {
        color: var(--gray);
        font-size: 0.9rem;
    }
    
    .products-table {
        overflow-x: auto;
        margin-bottom: 2rem;
    }
    
    .products-table table {
        width: 100%;
        border-collapse: collapse;
    }
    
    .products-table th {
        text-align: right;
        padding: 1rem;
        background: var(--light);
        color: var(--dark);
        font-weight: 600;
        border-bottom: 1px solid var(--border);
        white-space: nowrap;
    }
    
    .products-table td {
        padding: 1rem;
        border-bottom: 1px solid var(--border);
        color: var(--dark);
        vertical-align: middle;
    }
    
    .product-cell {
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .product-image-small {
        width: 50px;
        height: 50px;
        border-radius: 8px;
        background: var(--light);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        color: var(--gray);
        flex-shrink: 0;
    }
    
    .product-image-small img {
        width: 100%;
        height: 100%;
        border-radius: 8px;
        object-fit: cover;
    }
    
    .product-info-small h4 {
        font-size: 1rem;
        margin-bottom: 0.3rem;
        color: var(--dark);
    }
    
    .product-sku {
        color: var(--gray);
        font-size: 0.8rem;
    }
    
    .category-badge {
        background: var(--light);
        color: var(--dark);
        padding: 0.3rem 0.8rem;
        border-radius: 20px;
        font-size: 0.8rem;
    }
    
    .product-price {
        font-weight: 600;
        color: var(--primary);
    }
    
    .stock-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .stock-amount {
        font-weight: 600;
    }
    
    .stock-amount.in-stock {
        color: var(--success);
    }
    
    .stock-amount.low-stock {
        color: var(--warning);
    }
    
    .stock-amount.out-of-stock {
        color: var(--danger);
    }
    
    .stock-warning {
        width: 20px;
        height: 20px;
        background: var(--warning);
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.8rem;
        font-weight: bold;
    }
    
    .status-badge.available {
        background: #d1fae5;
        color: #065f46;
        padding: 0.3rem 0.8rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
    }
    
    .status-badge.unavailable {
        background: #fee2e2;
        color: #991b1b;
        padding: 0.3rem 0.8rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
    }
    
    .sales-count {
        font-weight: 600;
        color: var(--dark);
    }
    
    .action-buttons {
        display: flex;
        gap: 0.5rem;
    }
    
    .action-btn {
        width: 32px;
        height: 32px;
        border-radius: 4px;
        border: none;
        cursor: pointer;
        transition: var(--transition);
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .action-btn.edit {
        background: #dbeafe;
        color: #1e40af;
    }
    
    .action-btn.view {
        background: #d1fae5;
        color: #065f46;
    }
    
    .action-btn.duplicate {
        background: #fef3c7;
        color: #92400e;
    }
    
    .action-btn.delete {
        background: #fee2e2;
        color: #991b1b;
    }
    
    .action-btn:hover {
        opacity: 0.8;
    }
    
    .pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 1rem;
        margin-top: 2rem;
    }
    
    .page-btn {
        padding: 0.5rem 1rem;
        border: 1px solid var(--border);
        background: white;
        border-radius: var(--radius);
        cursor: pointer;
        transition: var(--transition);
    }
    
    .page-btn:hover:not(:disabled) {
        border-color: var(--primary);
        color: var(--primary);
    }
    
    .page-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
    
    .page-numbers {
        display: flex;
        gap: 0.5rem;
    }
    
    .page-number {
        width: 36px;
        height: 36px;
        border: 1px solid var(--border);
        background: white;
        border-radius: 4px;
        cursor: pointer;
        transition: var(--transition);
    }
    
    .page-number:hover {
        border-color: var(--primary);
        color: var(--primary);
    }
    
    .page-number.active {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
    }
    
    .page-dots {
        display: flex;
        align-items: center;
        padding: 0 0.5rem;
        color: var(--gray);
    }
    
    .form-options {
        display: flex;
        gap: 2rem;
        margin: 1rem 0;
    }
    
    .checkbox {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
    }
    
    .checkbox input {
        width: 18px;
        height: 18px;
    }
    
    .btn-danger {
        background: var(--danger);
        color: white;
        border: none;
        padding: 0.8rem 1.5rem;
        border-radius: var(--radius);
        cursor: pointer;
        font-weight: 600;
        transition: var(--transition);
    }
    
    .btn-danger:hover {
        background: #dc2626;
    }
`;

// إضافة الأنماط
const productsStyleSheet = document.createElement('style');
productsStyleSheet.textContent = productsStyles;
document.head.appendChild(productsStyleSheet);