// نظام إدارة المتجر
class StoreAdmin {
    constructor() {
        this.currentUser = null;
        this.store = null;
        this.products = [];
        this.orders = [];
        this.notifications = [];
        
        this.init();
    }
    
    async init() {
        // التحقق من تسجيل الدخول
        await this.checkAuth();
        
        // تحميل بيانات المتجر
        await this.loadStoreData();
        
        // تحميل البيانات
        await this.loadData();
        
        // تهيئة الواجهة
        this.initUI();
        this.loadDashboard();
        this.setupEventListeners();
    }
    
    async checkAuth() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        if (!this.currentUser || this.currentUser.role !== 'store') {
            window.location.href = '../auth/login.html';
            return;
        }
    }
    
    async loadStoreData() {
        this.store = await db.getStoreById(this.currentUser.storeId);
        
        if (!this.store) {
            // إذا لم يكن للمتجر بيانات، قم بإنشائها
            this.store = {
                id: this.currentUser.storeId,
                name: this.currentUser.name,
                ownerId: this.currentUser.id,
                category: 'grocery',
                description: 'متجر جديد على يبرود أونلاين',
                phone: this.currentUser.phone,
                address: 'يبرود، سوريا',
                rating: 0,
                totalOrders: 0,
                isActive: true,
                isVerified: false,
                createdAt: new Date().toISOString()
            };
            
            await db.updateStore(this.store.id, this.store);
        }
    }
    
    async loadData() {
        // تحميل منتجات المتجر
        this.products = await db.getProductsByStore(this.store.id);
        
        // تحميل طلبات المتجر
        this.orders = await db.getOrdersByStore(this.store.id);
        
        // تحميل الإشعارات
        this.notifications = JSON.parse(localStorage.getItem(`notifications_${this.store.id}`)) || [];
    }
    
    initUI() {
        // تحديث معلومات المتجر
        this.updateStoreInfo();
        
        // تحديث التاريخ الحالي
        this.updateCurrentDate();
        
        // تحديث إحصائيات المتجر
        this.updateStoreStats();
    }
    
    updateStoreInfo() {
        document.getElementById('storeName').textContent = this.store.name;
        document.getElementById('welcomeMessage').textContent = `مرحباً، ${this.store.name}`;
        
        // تحديث صورة المتجر إذا كانت موجودة
        const storeLogo = document.getElementById('storeLogo');
        if (this.store.logo) {
            storeLogo.innerHTML = `<img src="../assets/images/${this.store.logo}" alt="${this.store.name}">`;
        }
    }
    
    updateCurrentDate() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        
        document.getElementById('currentDate').textContent = 
            now.toLocaleDateString('ar-SY', options);
    }
    
    async updateStoreStats() {
        const stats = await db.getDashboardStats(this.currentUser.id);
        
        document.getElementById('totalOrders').textContent = stats.totalOrders;
        document.getElementById('totalRevenue').textContent = this.formatPrice(stats.totalRevenue);
        document.getElementById('totalProducts').textContent = stats.totalProducts;
        document.getElementById('storeRating').textContent = this.store.rating.toFixed(1);
        
        document.getElementById('productsCount').textContent = stats.totalProducts;
        document.getElementById('ordersCount').textContent = stats.totalOrders;
    }
    
    async loadDashboard() {
        await this.loadRecentOrders();
        await this.loadTopProducts();
        await this.loadNotifications();
    }
    
    async loadRecentOrders() {
        const tableBody = document.querySelector('#recentOrdersTable tbody');
        if (!tableBody) return;
        
        const recentOrders = this.orders.slice(0, 5);
        
        tableBody.innerHTML = recentOrders.map(order => `
            <tr>
                <td>${order.id}</td>
                <td>${order.customerName}</td>
                <td>${this.formatPrice(order.total)}</td>
                <td>
                    <span class="status-badge ${order.orderStatus}">
                        ${this.getStatusText(order.orderStatus)}
                    </span>
                </td>
                <td>${this.formatDate(order.createdAt)}</td>
                <td>
                    <button class="action-btn view" onclick="viewOrder('${order.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn edit" onclick="editOrder('${order.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    async loadTopProducts() {
        const grid = document.getElementById('topProductsGrid');
        if (!grid) return;
        
        // فرز المنتجات حسب المبيعات
        const topProducts = [...this.products]
            .sort((a, b) => b.totalSales - a.totalSales)
            .slice(0, 4);
        
        grid.innerHTML = topProducts.map(product => `
            <div class="product-item">
                <div class="product-image">
                    ${product.images && product.images.length > 0 
                        ? `<img src="../assets/images/${product.images[0]}" alt="${product.name}">`
                        : `<i class="fas fa-box"></i>`
                    }
                </div>
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <p>${this.formatPrice(product.price)}</p>
                    <div class="product-stats">
                        <span class="sales">
                            <i class="fas fa-shopping-bag"></i>
                            ${product.totalSales || 0} مبيع
                        </span>
                        <span class="stock ${product.stock <= product.lowStock ? 'low' : ''}">
                            <i class="fas fa-box"></i>
                            ${product.stock} متوفر
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    async loadNotifications() {
        const list = document.getElementById('notificationsList');
        if (!list) return;
        
        const unreadNotifications = this.notifications.filter(n => !n.read);
        const notificationDot = document.querySelector('.notification-dot');
        
        if (unreadNotifications.length > 0) {
            notificationDot.style.display = 'block';
        }
        
        // عرض آخر 5 إشعارات
        const recentNotifications = this.notifications.slice(-5).reverse();
        
        list.innerHTML = recentNotifications.map(notification => `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}">
                <div class="notification-icon">
                    <i class="fas fa-${notification.icon || 'bell'}"></i>
                </div>
                <div class="notification-content">
                    <p>${notification.message}</p>
                    <small>${this.formatTime(notification.timestamp)}</small>
                </div>
                ${!notification.read ? `
                    <button class="mark-read" onclick="markAsRead('${notification.id}')">
                        <i class="fas fa-check"></i>
                    </button>
                ` : ''}
            </div>
        `).join('');
    }
    
    async addProduct(productData) {
        try {
            const product = {
                storeId: this.store.id,
                name: productData.name,
                description: productData.description,
                price: parseInt(productData.price),
                category: productData.category,
                stock: parseInt(productData.stock),
                lowStock: 10,
                isAvailable: true,
                totalSales: 0,
                rating: 0,
                createdAt: new Date().toISOString()
            };
            
            const newProduct = await db.createProduct(product);
            
            // إضافة المنتج للقائمة المحلية
            this.products.push(newProduct);
            
            // إضافة إشعار
            this.addNotification({
                icon: 'box',
                message: `تمت إضافة منتج جديد: ${product.name}`,
                type: 'success'
            });
            
            // تحديث الإحصائيات
            await this.updateStoreStats();
            await this.loadTopProducts();
            
            return newProduct;
            
        } catch (error) {
            console.error('Error adding product:', error);
            this.showNotification('حدث خطأ أثناء إضافة المنتج', 'error');
        }
    }
    
    async updateOrderStatus(orderId, newStatus) {
        try {
            const updatedOrder = await db.updateOrderStatus(orderId, newStatus);
            
            if (updatedOrder) {
                // تحديث القائمة المحلية
                const orderIndex = this.orders.findIndex(o => o.id === orderId);
                if (orderIndex !== -1) {
                    this.orders[orderIndex] = updatedOrder;
                }
                
                // إضافة إشعار
                this.addNotification({
                    icon: 'shopping-bag',
                    message: `تم تحديث حالة الطلب ${orderId} إلى ${this.getStatusText(newStatus)}`,
                    type: 'info'
                });
                
                // تحديث الواجهة
                await this.loadRecentOrders();
                this.showNotification('تم تحديث حالة الطلب بنجاح', 'success');
            }
            
        } catch (error) {
            console.error('Error updating order:', error);
            this.showNotification('حدث خطأ أثناء تحديث الطلب', 'error');
        }
    }
    
    addNotification(notification) {
        const newNotification = {
            id: Date.now().toString(),
            ...notification,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        this.notifications.push(newNotification);
        localStorage.setItem(`notifications_${this.store.id}`, JSON.stringify(this.notifications));
        
        // تحديث عرض الإشعارات
        this.loadNotifications();
    }
    
    markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            localStorage.setItem(`notifications_${this.store.id}`, JSON.stringify(this.notifications));
            this.loadNotifications();
        }
    }
    
    markAllAsRead() {
        this.notifications.forEach(n => n.read = true);
        localStorage.setItem(`notifications_${this.store.id}`, JSON.stringify(this.notifications));
        this.loadNotifications();
        this.showNotification('تم تعيين جميع الإشعارات كمقروءة', 'success');
    }
    
    setupEventListeners() {
        // نموذج إضافة منتج
        const addProductForm = document.getElementById('addProductForm');
        if (addProductForm) {
            addProductForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const formData = new FormData(addProductForm);
                const productData = Object.fromEntries(formData.entries());
                
                await this.addProduct(productData);
                closeAddProductModal();
                addProductForm.reset();
                
                this.showNotification('تم إضافة المنتج بنجاح!', 'success');
            });
        }
        
        // رفع الصور
        const imageUpload = document.getElementById('productImages');
        if (imageUpload) {
            imageUpload.addEventListener('change', function(e) {
                const preview = document.getElementById('imagePreview');
                preview.innerHTML = '';
                
                Array.from(e.target.files).forEach(file => {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const img = document.createElement('div');
                        img.className = 'preview-image';
                        img.innerHTML = `
                            <img src="${e.target.result}" alt="Preview">
                            <button type="button" class="remove-image">&times;</button>
                        `;
                        preview.appendChild(img);
                    };
                    reader.readAsDataURL(file);
                });
            });
        }
        
        // زر الإشعارات
        const notificationBtn = document.getElementById('notificationBtn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                this.toggleNotifications();
            });
        }
    }
    
    toggleNotifications() {
        const list = document.getElementById('notificationsList');
        list.classList.toggle('show');
    }
    
    // دوال مساعدة
    formatPrice(price) {
        if (price >= 1000000) {
            return (price / 1000000).toFixed(2) + ' مليون ل.س';
        } else if (price >= 1000) {
            return (price / 1000).toFixed(1) + ' ألف ل.س';
        }
        return price.toLocaleString('ar-SY') + ' ل.س';
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SY', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    formatTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 60) {
            return `منذ ${minutes} دقيقة`;
        } else if (hours < 24) {
            return `منذ ${hours} ساعة`;
        } else if (days < 7) {
            return `منذ ${days} يوم`;
        } else {
            return this.formatDate(dateString);
        }
    }
    
    getStatusText(status) {
        const statusMap = {
            'pending': 'قيد الانتظار',
            'confirmed': 'تم التأكيد',
            'preparing': 'قيد التحضير',
            'ready': 'جاهز للتوصيل',
            'delivering': 'قيد التوصيل',
            'delivered': 'تم التوصيل',
            'cancelled': 'ملغى'
        };
        
        return statusMap[status] || status;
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

// تهيئة لوحة تحكم المتجر
let storeAdmin = null;
document.addEventListener('DOMContentLoaded', async () => {
    storeAdmin = new StoreAdmin();
    window.storeAdmin = storeAdmin;
});

// دوال عامة للاستخدام
function addNewProduct() {
    document.getElementById('addProductModal').classList.add('show');
}

function closeAddProductModal() {
    document.getElementById('addProductModal').classList.remove('show');
}

function viewOrder(orderId) {
    window.location.href = `order-details.html?id=${orderId}`;
}

function editOrder(orderId) {
    window.location.href = `edit-order.html?id=${orderId}`;
}

function markAsRead(notificationId) {
    if (storeAdmin) {
        storeAdmin.markAsRead(notificationId);
    }
}

function markAllAsRead() {
    if (storeAdmin) {
        storeAdmin.markAllAsRead();
    }
}

// CSS الخاص بلوحة تحكم المتجر
const storeAdminStyles = `
    .store-admin-container {
        display: flex;
        min-height: 100vh;
        background: #f8fafc;
    }
    
    .store-sidebar {
        width: 260px;
        background: white;
        border-left: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        box-shadow: 2px 0 10px rgba(0,0,0,0.05);
    }
    
    .store-info {
        padding: 2rem 1.5rem;
        text-align: center;
        border-bottom: 1px solid var(--border);
    }
    
    .store-logo {
        width: 80px;
        height: 80px;
        background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
        border-radius: 50%;
        margin: 0 auto 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 2rem;
    }
    
    .store-logo img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
    }
    
    .store-info h3 {
        font-size: 1.2rem;
        margin-bottom: 0.5rem;
        color: var(--dark);
    }
    
    .store-status {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        color: var(--gray);
        font-size: 0.9rem;
    }
    
    .status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
    }
    
    .status-dot.online {
        background: var(--success);
    }
    
    .status-dot.offline {
        background: var(--gray);
    }
    
    .store-nav {
        flex: 1;
        padding: 1.5rem 0;
        display: flex;
        flex-direction: column;
        gap: 5px;
    }
    
    .store-nav a {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 0.8rem 1.5rem;
        color: var(--dark);
        text-decoration: none;
        transition: var(--transition);
        position: relative;
    }
    
    .store-nav a:hover {
        background: #f8fafc;
        color: var(--primary);
    }
    
    .store-nav a.active {
        background: var(--primary);
        color: white;
        border-right: 3px solid var(--primary-dark);
    }
    
    .store-nav a.active .badge {
        background: white;
        color: var(--primary);
    }
    
    .badge {
        background: var(--danger);
        color: white;
        font-size: 0.8rem;
        padding: 2px 8px;
        border-radius: 10px;
        margin-right: auto;
    }
    
    .store-sidebar-footer {
        padding: 1.5rem;
        border-top: 1px solid var(--border);
    }
    
    .store-main {
        flex: 1;
        overflow-y: auto;
        padding: 2rem;
    }
    
    .store-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        padding-bottom: 1.5rem;
        border-bottom: 1px solid var(--border);
    }
    
    .store-welcome h1 {
        font-size: 1.8rem;
        margin-bottom: 0.5rem;
        color: var(--dark);
    }
    
    .store-welcome p {
        color: var(--gray);
    }
    
    .store-actions {
        display: flex;
        align-items: center;
        gap: 1.5rem;
    }
    
    .store-notifications {
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .notification-btn {
        background: none;
        border: none;
        font-size: 1.2rem;
        color: var(--gray);
        cursor: pointer;
        position: relative;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: var(--transition);
    }
    
    .notification-btn:hover {
        background: var(--light);
        color: var(--dark);
    }
    
    .notification-dot {
        position: absolute;
        top: 8px;
        right: 8px;
        width: 8px;
        height: 8px;
        background: var(--danger);
        border-radius: 50%;
        display: none;
    }
    
    .user-dropdown {
        position: relative;
    }
    
    .user-btn {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--primary);
        color: white;
        border: none;
        cursor: pointer;
        font-size: 1.2rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .dropdown-menu {
        position: absolute;
        top: 100%;
        left: 0;
        background: white;
        box-shadow: var(--shadow-lg);
        border-radius: var(--radius);
        padding: 0.5rem;
        min-width: 200px;
        display: none;
        z-index: 100;
    }
    
    .user-dropdown:hover .dropdown-menu {
        display: block;
    }
    
    .dropdown-menu a {
        display: block;
        padding: 0.8rem 1rem;
        color: var(--dark);
        text-decoration: none;
        display: flex;
        align-items: center;
        gap: 8px;
        border-radius: 4px;
        transition: var(--transition);
    }
    
    .dropdown-menu a:hover {
        background: var(--light);
    }
    
    .dropdown-menu hr {
        margin: 0.5rem 0;
        border: none;
        border-top: 1px solid var(--border);
    }
    
    .store-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
    }
    
    .stat-card {
        background: white;
        border-radius: var(--radius);
        padding: 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        box-shadow: var(--shadow);
        transition: var(--transition);
    }
    
    .stat-card:hover {
        transform: translateY(-5px);
        box-shadow: var(--shadow-lg);
    }
    
    .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: var(--radius);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 1.5rem;
    }
    
    .stat-info {
        flex: 1;
    }
    
    .stat-info h3 {
        font-size: 1.8rem;
        margin-bottom: 0.3rem;
        color: var(--dark);
    }
    
    .stat-info p {
        color: var(--gray);
        font-size: 0.9rem;
    }
    
    .stat-trend {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 0.9rem;
        font-weight: 600;
    }
    
    .stat-trend.up {
        color: var(--success);
    }
    
    .stat-trend.down {
        color: var(--danger);
    }
    
    .recent-section {
        background: white;
        border-radius: var(--radius);
        padding: 1.5rem;
        margin-bottom: 2rem;
        box-shadow: var(--shadow);
    }
    
    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
    }
    
    .section-header h2 {
        font-size: 1.3rem;
        color: var(--dark);
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .view-all {
        color: var(--primary);
        text-decoration: none;
        font-weight: 600;
        font-size: 0.9rem;
        transition: var(--transition);
    }
    
    .view-all:hover {
        gap: 5px;
    }
    
    .orders-table {
        overflow-x: auto;
    }
    
    .orders-table table {
        width: 100%;
        border-collapse: collapse;
    }
    
    .orders-table th {
        text-align: right;
        padding: 1rem;
        background: var(--light);
        color: var(--dark);
        font-weight: 600;
        border-bottom: 1px solid var(--border);
    }
    
    .orders-table td {
        padding: 1rem;
        border-bottom: 1px solid var(--border);
        color: var(--dark);
    }
    
    .orders-table tr:hover {
        background: var(--light);
    }
    
    .status-badge {
        padding: 0.3rem 0.8rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
        display: inline-block;
    }
    
    .status-badge.pending {
        background: #fef3c7;
        color: #92400e;
    }
    
    .status-badge.confirmed {
        background: #d1fae5;
        color: #065f46;
    }
    
    .status-badge.delivering {
        background: #dbeafe;
        color: #1e40af;
    }
    
    .status-badge.delivered {
        background: #dcfce7;
        color: #166534;
    }
    
    .status-badge.cancelled {
        background: #fee2e2;
        color: #991b1b;
    }
    
    .action-btn {
        width: 32px;
        height: 32px;
        border-radius: 4px;
        border: none;
        cursor: pointer;
        transition: var(--transition);
        display: inline-flex;
        align-items: center;
        justify-content: center;
    }
    
    .action-btn.view {
        background: #d1fae5;
        color: #065f46;
    }
    
    .action-btn.edit {
        background: #dbeafe;
        color: #1e40af;
        margin-right: 5px;
    }
    
    .action-btn:hover {
        opacity: 0.8;
    }
    
    .popular-section {
        background: white;
        border-radius: var(--radius);
        padding: 1.5rem;
        margin-bottom: 2rem;
        box-shadow: var(--shadow);
    }
    
    .products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
    }
    
    .product-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        transition: var(--transition);
    }
    
    .product-item:hover {
        border-color: var(--primary);
        transform: translateY(-2px);
    }
    
    .product-image {
        width: 60px;
        height: 60px;
        border-radius: 8px;
        background: var(--light);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        color: var(--gray);
    }
    
    .product-image img {
        width: 100%;
        height: 100%;
        border-radius: 8px;
        object-fit: cover;
    }
    
    .product-info {
        flex: 1;
    }
    
    .product-info h4 {
        font-size: 1rem;
        margin-bottom: 0.3rem;
        color: var(--dark);
    }
    
    .product-info p {
        color: var(--primary);
        font-weight: 600;
        margin-bottom: 0.5rem;
    }
    
    .product-stats {
        display: flex;
        gap: 1rem;
        font-size: 0.8rem;
    }
    
    .product-stats span {
        display: flex;
        align-items: center;
        gap: 4px;
        color: var(--gray);
    }
    
    .product-stats .sales {
        color: var(--success);
    }
    
    .product-stats .stock.low {
        color: var(--danger);
    }
    
    .notifications-section {
        background: white;
        border-radius: var(--radius);
        padding: 1.5rem;
        box-shadow: var(--shadow);
    }
    
    .mark-all-read {
        background: none;
        border: none;
        color: var(--primary);
        font-weight: 600;
        cursor: pointer;
        font-size: 0.9rem;
        transition: var(--transition);
    }
    
    .mark-all-read:hover {
        text-decoration: underline;
    }
    
    .notifications-list {
        max-height: 300px;
        overflow-y: auto;
    }
    
    .notification-item {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        padding: 1rem;
        border-bottom: 1px solid var(--border);
        transition: var(--transition);
    }
    
    .notification-item:last-child {
        border-bottom: none;
    }
    
    .notification-item:hover {
        background: var(--light);
    }
    
    .notification-item.unread {
        background: #f0fdf4;
    }
    
    .notification-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--light);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--primary);
        font-size: 1.2rem;
    }
    
    .notification-content {
        flex: 1;
    }
    
    .notification-content p {
        margin-bottom: 0.3rem;
        color: var(--dark);
    }
    
    .notification-content small {
        color: var(--gray);
        font-size: 0.8rem;
    }
    
    .mark-read {
        background: none;
        border: none;
        color: var(--primary);
        cursor: pointer;
        font-size: 1rem;
        opacity: 0.7;
        transition: var(--transition);
    }
    
    .mark-read:hover {
        opacity: 1;
    }
    
    .modal {
        position: fixed;
        top: 0;
        right: 0;
        left: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        z-index: 1000;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 1rem;
    }
    
    .modal.show {
        display: flex;
    }
    
    .modal-content {
        background: white;
        border-radius: var(--radius);
        width: 100%;
        max-width: 600px;
        max-height: 90vh;
        overflow-y: auto;
    }
    
    .modal-header {
        padding: 1.5rem;
        border-bottom: 1px solid var(--border);
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .modal-header h2 {
        font-size: 1.5rem;
        color: var(--dark);
    }
    
    .close-modal {
        background: none;
        border: none;
        font-size: 1.5rem;
        color: var(--gray);
        cursor: pointer;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: var(--transition);
    }
    
    .close-modal:hover {
        background: var(--light);
    }
    
    .modal-form {
        padding: 1.5rem;
    }
    
    .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        margin-bottom: 1rem;
    }
    
    .form-group {
        margin-bottom: 1rem;
    }
    
    .form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 600;
        color: var(--dark);
    }
    
    .form-group input,
    .form-group select,
    .form-group textarea {
        width: 100%;
        padding: 0.8rem;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        font-family: 'Cairo', sans-serif;
        font-size: 1rem;
        transition: var(--transition);
    }
    
    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
    }
    
    .image-upload {
        margin-bottom: 1rem;
    }
    
    .upload-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 0.8rem 1.5rem;
        background: var(--light);
        border: 2px dashed var(--border);
        border-radius: var(--radius);
        cursor: pointer;
        transition: var(--transition);
    }
    
    .upload-btn:hover {
        border-color: var(--primary);
        background: #f0fdf4;
    }
    
    .image-upload input {
        display: none;
    }
    
    .image-preview {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
        margin-top: 1rem;
    }
    
    .preview-image {
        position: relative;
        width: 100px;
        height: 100px;
        border-radius: var(--radius);
        overflow: hidden;
    }
    
    .preview-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .remove-image {
        position: absolute;
        top: 5px;
        left: 5px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--danger);
        color: white;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.8rem;
    }
    
    .form-actions {
        display: flex;
        gap: 1rem;
        margin-top: 2rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--border);
    }
    
    .store-notification {
        position: fixed;
        top: 20px;
        left: 20px;
        background: white;
        padding: 1rem 1.5rem;
        border-radius: var(--radius);
        box-shadow: var(--shadow-lg);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 2000;
        animation: slideIn 0.3s ease;
        border-right: 4px solid var(--primary);
    }
    
    .store-notification.success {
        border-color: var(--success);
    }
    
    .store-notification.error {
        border-color: var(--danger);
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @media (max-width: 992px) {
        .store-sidebar {
            width: 70px;
        }
        
        .store-info h3,
        .store-nav a span,
        .badge,
        .store-sidebar-footer a span {
            display: none;
        }
        
        .store-nav a {
            justify-content: center;
            padding: 1rem;
        }
        
        .stat-card {
            flex-direction: column;
            text-align: center;
        }
        
        .form-row {
            grid-template-columns: 1fr;
        }
    }
    
    @media (max-width: 768px) {
        .store-admin-container {
            flex-direction: column;
        }
        
        .store-sidebar {
            width: 100%;
            flex-direction: row;
            padding: 0.5rem;
        }
        
        .store-info {
            display: none;
        }
        
        .store-nav {
            flex-direction: row;
            padding: 0;
            flex: 1;
            justify-content: space-around;
        }
        
        .store-nav a {
            flex-direction: column;
            gap: 5px;
            font-size: 0.8rem;
        }
        
        .store-nav a span {
            display: block;
        }
        
        .store-main {
            padding: 1rem;
        }
        
        .store-header {
            flex-direction: column;
            gap: 1rem;
            text-align: center;
        }
        
        .store-stats {
            grid-template-columns: 1fr;
        }
    }
`;

// إضافة الأنماط
const storeAdminStyleSheet = document.createElement('style');
storeAdminStyleSheet.textContent = storeAdminStyles;
document.head.appendChild(storeAdminStyleSheet);