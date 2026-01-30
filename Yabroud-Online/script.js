// النظام الرئيسي لتطبيق يبرود أونلاين
class YabroudOnline {
    constructor() {
        this.currentUser = null;
        this.cart = [];
        this.stores = [];
        this.products = [];
        this.categories = [];
        
        this.init();
    }
    
    async init() {
        // تحميل البيانات
        await this.loadData();
        
        // تهيئة المكونات
        this.initAuth();
        this.initUI();
        this.initCart();
        this.initSidebar();
        
        // تحميل المحتوى
        this.loadCategories();
        this.loadStores();
        this.loadProducts();
        this.loadOffers();
        
        // تحديث الإحصائيات
        this.updateStats();
    }
    
    async loadData() {
        // تحميل البيانات من LocalStorage أو API
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.stores = JSON.parse(localStorage.getItem('stores')) || await this.loadDefaultStores();
        this.products = JSON.parse(localStorage.getItem('products')) || await this.loadDefaultProducts();
        this.categories = JSON.parse(localStorage.getItem('categories')) || this.loadDefaultCategories();
    }
    
    async loadDefaultStores() {
        // بيانات افتراضية للمحلات
        return [
            {
                id: 1,
                name: "بقالة أبو أحمد",
                category: "grocery",
                description: "بقالة عائلية تعمل منذ أكثر من 25 عاماً",
                rating: 4.8,
                deliveryTime: "30-45 دقيقة",
                deliveryFee: 5000,
                minOrder: 25000,
                isFeatured: true,
                isOpen: true,
                phone: "0944-123-456",
                address: "سوق يبرود، مقابل الجامع الكبير",
                image: "store1.jpg",
                products: [101, 102, 103]
            },
            {
                id: 2,
                name: "مطعم الرفاعي",
                category: "restaurant",
                description: "أشهر مطعم للمأكولات الشعبية في يبرود",
                rating: 4.9,
                deliveryTime: "45-60 دقيقة",
                deliveryFee: 8000,
                minOrder: 30000,
                isFeatured: true,
                isOpen: true,
                phone: "0944-987-654",
                address: "شارع الحرية، يبرود",
                image: "store2.jpg",
                products: [201, 202, 203]
            },
            {
                id: 3,
                name: "صيدلية الحياة",
                category: "pharmacy",
                description: "صيدلية متكاملة بخدمة التوصيل السريع",
                rating: 4.7,
                deliveryTime: "20-30 دقيقة",
                deliveryFee: 7000,
                minOrder: 0,
                isFeatured: true,
                isOpen: true,
                phone: "0944-555-123",
                address: "شارع المستشفى، يبرود",
                image: "store3.jpg",
                products: [301, 302, 303]
            }
        ];
    }
    
    async loadDefaultProducts() {
        return [
            {
                id: 101,
                storeId: 1,
                name: "أرز بسمتي",
                description: "أرز بسمتي عالي الجودة",
                price: 25000,
                category: "rice",
                image: "rice.jpg",
                available: true,
                rating: 4.5
            },
            {
                id: 102,
                storeId: 1,
                name: "سكر أبيض",
                description: "سكر أبيض نقي",
                price: 18000,
                category: "sugar",
                image: "sugar.jpg",
                available: true,
                rating: 4.3
            },
            {
                id: 201,
                storeId: 2,
                name: "منسف لحم",
                description: "منسف لحم ضأن مع الأرز واللبن",
                price: 85000,
                category: "main-dish",
                image: "mansaf.jpg",
                available: true,
                rating: 4.9
            }
        ];
    }
    
    loadDefaultCategories() {
        return [
            { id: "grocery", name: "البقالة", icon: "fas fa-shopping-basket", color: "#10b981" },
            { id: "restaurant", name: "المطاعم", icon: "fas fa-utensils", color: "#3b82f6" },
            { id: "pharmacy", name: "الصيدليات", icon: "fas fa-pills", color: "#ef4444" },
            { id: "bakery", name: "المخابز", icon: "fas fa-bread-slice", color: "#f59e0b" },
            { id: "vegetables", name: "الخضار والفواكه", icon: "fas fa-carrot", color: "#10b981" },
            { id: "butcher", name: "الجزارة", icon: "fas fa-drumstick-bite", color: "#dc2626" },
            { id: "dairy", name: "الألبان والأجبان", icon: "fas fa-cheese", color: "#fbbf24" },
            { id: "sweets", name: "الحلويات", icon: "fas fa-cookie-bite", color: "#8b5cf6" }
        ];
    }
    
    initAuth() {
        // التحقق من حالة تسجيل الدخول
        this.updateAuthUI();
    }
    
    initUI() {
        // تحديث واجهة المستخدم
        this.updateCartCount();
    }
    
    initCart() {
        // تهيئة سلة التسوق
        this.saveCart();
    }
    
    initSidebar() {
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const closeSidebar = document.getElementById('closeSidebar');
        const overlay = document.getElementById('sidebarOverlay');
        const sidebar = document.getElementById('sidebarMenu');
        
        if (hamburgerBtn) {
            hamburgerBtn.addEventListener('click', () => {
                sidebar.classList.add('open');
                overlay.classList.add('active');
            });
        }
        
        if (closeSidebar) {
            closeSidebar.addEventListener('click', () => {
                sidebar.classList.remove('open');
                overlay.classList.remove('active');
            });
        }
        
        if (overlay) {
            overlay.addEventListener('click', () => {
                sidebar.classList.remove('open');
                overlay.classList.remove('active');
            });
        }
        
        this.loadSidebarContent();
    }
    
    loadSidebarContent() {
        const sidebarContent = document.querySelector('.sidebar-content');
        if (!sidebarContent) return;
        
        let html = `
            <div class="sidebar-section">
                <h4>التصنيفات</h4>
                ${this.categories.map(cat => `
                    <a href="#" class="sidebar-link" onclick="app.filterByCategory('${cat.id}')">
                        <i class="${cat.icon}"></i>
                        <span>${cat.name}</span>
                    </a>
                `).join('')}
            </div>
            
            <div class="sidebar-section">
                <h4>حسابي</h4>
                ${this.currentUser ? `
                    <a href="dashboard/" class="sidebar-link">
                        <i class="fas fa-tachometer-alt"></i>
                        <span>لوحة التحكم</span>
                    </a>
                    <a href="dashboard/orders.html" class="sidebar-link">
                        <i class="fas fa-shopping-bag"></i>
                        <span>طلباتي</span>
                    </a>
                    <a href="dashboard/profile.html" class="sidebar-link">
                        <i class="fas fa-user"></i>
                        <span>الملف الشخصي</span>
                    </a>
                    <a href="#" class="sidebar-link" onclick="app.logout()">
                        <i class="fas fa-sign-out-alt"></i>
                        <span>تسجيل الخروج</span>
                    </a>
                ` : `
                    <a href="auth/login.html" class="sidebar-link">
                        <i class="fas fa-sign-in-alt"></i>
                        <span>تسجيل الدخول</span>
                    </a>
                    <a href="auth/register.html" class="sidebar-link">
                        <i class="fas fa-user-plus"></i>
                        <span>إنشاء حساب</span>
                    </a>
                `}
            </div>
            
            <div class="sidebar-section">
                <h4>المساعدة</h4>
                <a href="#" class="sidebar-link">
                    <i class="fas fa-question-circle"></i>
                    <span>الأسئلة الشائعة</span>
                </a>
                <a href="#" class="sidebar-link">
                    <i class="fas fa-headset"></i>
                    <span>الدعم الفني</span>
                </a>
                <a href="#" class="sidebar-link">
                    <i class="fas fa-info-circle"></i>
                    <span>عن التطبيق</span>
                </a>
            </div>
        `;
        
        sidebarContent.innerHTML = html;
    }
    
    updateAuthUI() {
        const userMenu = document.getElementById('userMenu');
        const sidebarUserInfo = document.getElementById('sidebarUserInfo');
        
        if (this.currentUser) {
            if (userMenu) {
                userMenu.innerHTML = `
                    <div class="user-dropdown">
                        <button class="user-btn">
                            <i class="fas fa-user-circle"></i>
                            ${this.currentUser.name}
                        </button>
                        <div class="dropdown-menu">
                            <a href="dashboard/"><i class="fas fa-tachometer-alt"></i> لوحة التحكم</a>
                            <a href="dashboard/orders.html"><i class="fas fa-shopping-bag"></i> طلباتي</a>
                            <a href="dashboard/profile.html"><i class="fas fa-user"></i> الملف الشخصي</a>
                            <hr>
                            <a href="#" onclick="app.logout()"><i class="fas fa-sign-out-alt"></i> تسجيل الخروج</a>
                        </div>
                    </div>
                `;
            }
            
            if (sidebarUserInfo) {
                sidebarUserInfo.innerHTML = `
                    <div class="user-avatar">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <div class="user-details">
                        <h3>${this.currentUser.name}</h3>
                        <p>${this.currentUser.email}</p>
                    </div>
                `;
            }
        } else {
            if (userMenu) {
                userMenu.innerHTML = `
                    <a href="auth/login.html" class="btn-outline">
                        <i class="fas fa-user"></i> تسجيل الدخول
                    </a>
                `;
            }
        }
    }
    
    loadCategories() {
        const grid = document.getElementById('categoriesGrid');
        if (!grid) return;
        
        grid.innerHTML = this.categories.map(cat => `
            <div class="category-card" onclick="app.filterByCategory('${cat.id}')">
                <i class="${cat.icon}"></i>
                <h3>${cat.name}</h3>
                <p>تصفح المنتجات</p>
            </div>
        `).join('');
    }
    
    loadStores() {
        const grid = document.getElementById('storesGrid');
        if (!grid) return;
        
        const featuredStores = this.stores.filter(store => store.isFeatured);
        
        grid.innerHTML = featuredStores.map(store => `
            <div class="store-card">
                <div class="store-image">
                    <div class="store-badge">مميز</div>
                </div>
                <div class="store-info">
                    <div class="store-header">
                        <h3>${store.name}</h3>
                        <div class="store-rating">
                            <i class="fas fa-star"></i>
                            <span>${store.rating}</span>
                        </div>
                    </div>
                    <p class="store-description">${store.description}</p>
                    <div class="store-details">
                        <div class="store-detail">
                            <i class="fas fa-clock"></i>
                            <span>${store.deliveryTime}</span>
                        </div>
                        <div class="store-detail">
                            <i class="fas fa-shipping-fast"></i>
                            <span>${this.formatPrice(store.deliveryFee)}</span>
                        </div>
                    </div>
                    <div class="store-actions">
                        <button class="btn" onclick="app.viewStore(${store.id})">
                            <i class="fas fa-store"></i> تصفح المحل
                        </button>
                        <button class="btn btn-secondary" onclick="app.addStoreToFavorites(${store.id})">
                            <i class="fas fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    loadProducts() {
        const grid = document.getElementById('productsGrid');
        if (!grid) return;
        
        grid.innerHTML = this.products.map(product => `
            <div class="product-card">
                <div class="product-image">
                    <i class="fas fa-box"></i>
                </div>
                <div class="product-info">
                    <div class="product-header">
                        <h4>${product.name}</h4>
                        <div class="product-price">${this.formatPrice(product.price)}</div>
                    </div>
                    <p class="product-category">${product.description}</p>
                    <div class="product-actions">
                        <button class="btn btn-small" onclick="app.addToCart(${product.id})">
                            <i class="fas fa-cart-plus"></i> أضف للسلة
                        </button>
                        <button class="btn btn-small btn-secondary" onclick="app.viewProduct(${product.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    loadOffers() {
        const grid = document.getElementById('offersGrid');
        if (!grid) return;
        
        const offers = [
            {
                id: 1,
                title: "سلة الخضار الأسبوعية",
                description: "خضار وفواكه طازجة من المزارع المحلية",
                icon: "fas fa-shopping-basket",
                oldPrice: 65000,
                newPrice: 49900,
                badge: "خصم 25%"
            },
            {
                id: 2,
                title: "الاشتراك الشهري",
                description: "توصيل مجاني لجميع طلباتك خلال الشهر",
                icon: "fas fa-gem",
                newPrice: 30000,
                badge: "الأكثر توفيراً"
            },
            {
                id: 3,
                title: "طلبات الجيران",
                description: "تجميع طلبات الحي للحصول على توصيل مجاني",
                icon: "fas fa-users",
                badge: "جديد"
            }
        ];
        
        grid.innerHTML = offers.map(offer => `
            <div class="offer-card">
                <div class="offer-badge">${offer.badge}</div>
                <div class="offer-header">
                    <div class="offer-icon">
                        <i class="${offer.icon}"></i>
                    </div>
                    <div class="offer-content">
                        <h3>${offer.title}</h3>
                        <p>${offer.description}</p>
                    </div>
                </div>
                ${offer.oldPrice ? `
                    <div class="offer-price">
                        <span class="old-price">${this.formatPrice(offer.oldPrice)}</span>
                        <span class="new-price">${this.formatPrice(offer.newPrice)}</span>
                    </div>
                ` : `
                    <div class="offer-price">
                        <span class="new-price">${this.formatPrice(offer.newPrice)} / شهر</span>
                    </div>
                `}
                <button class="btn" onclick="app.selectOffer(${offer.id})">
                    <i class="fas fa-shopping-cart"></i> اشتري الآن
                </button>
            </div>
        `).join('');
    }
    
    updateStats() {
        document.getElementById('storesCount').textContent = this.stores.length;
        
        // محاكاة عدد الطلبات
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const todayOrders = orders.filter(order => {
            const orderDate = new Date(order.createdAt);
            const today = new Date();
            return orderDate.toDateString() === today.toDateString();
        });
        
        document.getElementById('ordersCount').textContent = todayOrders.length;
    }
    
    formatPrice(price) {
        // تنسيق السعر بالليرة السورية
        if (price >= 1000000) {
            return (price / 1000000).toFixed(2) + ' مليون ل.س';
        } else if (price >= 1000) {
            return (price / 1000).toFixed(1) + ' ألف ل.س';
        }
        return price.toLocaleString('ar-SY') + ' ل.س';
    }
    
    addToCart(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;
        
        const cartItem = this.cart.find(item => item.productId === productId);
        
        if (cartItem) {
            cartItem.quantity += 1;
        } else {
            this.cart.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                storeId: product.storeId
            });
        }
        
        this.saveCart();
        this.updateCartCount();
        this.showNotification('تمت إضافة المنتج إلى السلة', 'success');
    }
    
    updateCartCount() {
        const count = this.cart.reduce((total, item) => total + item.quantity, 0);
        document.querySelectorAll('.cart-count').forEach(el => {
            el.textContent = count;
        });
    }
    
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }
    
    showNotification(message, type = 'info') {
        // إنشاء إشعار
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 3000);
    }
    
    filterByCategory(categoryId) {
        // تصفية المحلات حسب التصنيف
        const filteredStores = this.stores.filter(store => store.category === categoryId);
        this.showNotification(`عرض ${filteredStores.length} محل في ${categoryId}`);
    }
    
    viewStore(storeId) {
        window.location.href = `store.html?id=${storeId}`;
    }
    
    viewProduct(productId) {
        window.location.href = `product.html?id=${productId}`;
    }
    
    selectOffer(offerId) {
        this.showNotification('تم اختيار العرض بنجاح', 'success');
    }
    
    addStoreToFavorites(storeId) {
        if (!this.currentUser) {
            window.location.href = 'auth/login.html';
            return;
        }
        
        let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        if (!favorites.includes(storeId)) {
            favorites.push(storeId);
            localStorage.setItem('favorites', JSON.stringify(favorites));
            this.showNotification('تمت إضافة المحل إلى المفضلة', 'success');
        } else {
            this.showNotification('المحل موجود بالفعل في المفضلة', 'info');
        }
    }
    
    logout() {
        localStorage.removeItem('currentUser');
        this.currentUser = null;
        this.updateAuthUI();
        this.loadSidebarContent();
        this.showNotification('تم تسجيل الخروج بنجاح', 'success');
        setTimeout(() => window.location.href = 'index.html', 1000);
    }
}

// تهيئة التطبيق
const app = new YabroudOnline();
window.app = app;

// إضافة الأنماط للإشعارات
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        left: 20px;
        background: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 2000;
        animation: slideIn 0.3s ease;
        border-right: 4px solid #10b981;
    }
    
    .notification.success {
        border-color: #10b981;
    }
    
    .notification.info {
        border-color: #3b82f6;
    }
    
    .notification button {
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        margin-right: auto;
        color: #9ca3af;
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
    
    .user-dropdown {
        position: relative;
    }
    
    .user-btn {
        background: var(--primary);
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: var(--radius);
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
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
        z-index: 1000;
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
    }
    
    .dropdown-menu a:hover {
        background: var(--light);
    }
    
    .dropdown-menu hr {
        margin: 0.5rem 0;
        border: none;
        border-top: 1px solid var(--border);
    }
`;
document.head.appendChild(style);