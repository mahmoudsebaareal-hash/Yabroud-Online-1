// نظام قاعدة البيانات المحلية
class LocalDatabase {
    constructor() {
        this.init();
    }
    
    init() {
        // تهيئة التخزين المحلي إذا كان فارغاً
        if (!localStorage.getItem('users')) {
            this.initDefaultData();
        }
    }
    
    initDefaultData() {
        // المستخدمين الافتراضيين
        const users = [
            {
                id: 1,
                name: "أحمد محمد",
                email: "ahmed@yabroud.com",
                phone: "0944123456",
                password: "123456",
                role: "customer",
                address: "يبرود، سوريا",
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                name: "بقالة أبو أحمد",
                email: "store@yabroud.com",
                phone: "0944987654",
                password: "123456",
                role: "store",
                storeId: 1,
                address: "سوق يبرود",
                createdAt: new Date().toISOString()
            }
        ];
        
        // المتاجر الافتراضية
        const stores = [
            {
                id: 1,
                name: "بقالة أبو أحمد",
                ownerId: 2,
                category: "grocery",
                description: "بقالة عائلية تعمل منذ أكثر من 25 عاماً",
                logo: "store1.jpg",
                cover: "cover1.jpg",
                phone: "0944123456",
                address: "سوق يبرود، مقابل الجامع الكبير",
                location: { lat: 33.8067, lng: 36.4858 },
                rating: 4.8,
                totalOrders: 1250,
                isActive: true,
                isVerified: true,
                createdAt: new Date().toISOString(),
                businessHours: {
                    sunday: { open: "07:00", close: "23:00" },
                    monday: { open: "07:00", close: "23:00" },
                    tuesday: { open: "07:00", close: "23:00" },
                    wednesday: { open: "07:00", close: "23:00" },
                    thursday: { open: "07:00", close: "23:00" },
                    friday: { open: "07:00", close: "23:00" },
                    saturday: { open: "07:00", close: "23:00" }
                },
                settings: {
                    deliveryFee: 5000,
                    minOrder: 25000,
                    deliveryTime: "30-45 دقيقة",
                    paymentMethods: ["cash", "bank_transfer"]
                }
            }
        ];
        
        // الفئات
        const categories = [
            { id: "grocery", name: "البقالة", icon: "fas fa-shopping-basket", order: 1 },
            { id: "restaurant", name: "المطاعم", icon: "fas fa-utensils", order: 2 },
            { id: "pharmacy", name: "الصيدليات", icon: "fas fa-pills", order: 3 },
            { id: "bakery", name: "المخابز", icon: "fas fa-bread-slice", order: 4 },
            { id: "vegetables", name: "الخضار والفواكه", icon: "fas fa-carrot", order: 5 },
            { id: "butcher", name: "الجزارة", icon: "fas fa-drumstick-bite", order: 6 },
            { id: "dairy", name: "الألبان والأجبان", icon: "fas fa-cheese", order: 7 },
            { id: "sweets", name: "الحلويات", icon: "fas fa-cookie-bite", order: 8 },
            { id: "electronics", name: "الكهربائيات", icon: "fas fa-plug", order: 9 },
            { id: "clothing", name: "الملابس", icon: "fas fa-tshirt", order: 10 }
        ];
        
        // المنتجات الافتراضية
        const products = [
            {
                id: 101,
                storeId: 1,
                name: "أرز بسمتي",
                description: "أرز بسمتي عالي الجودة، 5 كيلو",
                price: 25000,
                comparePrice: 28000,
                cost: 20000,
                sku: "RICE-001",
                barcode: "123456789012",
                category: "rice",
                tags: ["أرز", "مواد غذائية", "أساسيات"],
                images: ["rice.jpg"],
                stock: 100,
                lowStock: 10,
                isAvailable: true,
                isFeatured: true,
                rating: 4.5,
                totalSales: 150,
                weight: 5,
                unit: "كيلو",
                createdAt: new Date().toISOString(),
                specifications: {
                    brand: "الدليل",
                    origin: "باكستان",
                    expiryDate: "2025-12-31"
                }
            },
            {
                id: 102,
                storeId: 1,
                name: "سكر أبيض",
                description: "سكر أبيض نقي، 2 كيلو",
                price: 18000,
                comparePrice: 20000,
                cost: 15000,
                sku: "SUGAR-001",
                category: "sugar",
                tags: ["سكر", "مواد غذائية"],
                images: ["sugar.jpg"],
                stock: 200,
                lowStock: 20,
                isAvailable: true,
                rating: 4.3,
                totalSales: 80,
                weight: 2,
                unit: "كيلو",
                createdAt: new Date().toISOString()
            }
        ];
        
        // الطلبات الافتراضية
        const orders = [
            {
                id: "ORD-2024-001",
                userId: 1,
                storeId: 1,
                items: [
                    { productId: 101, name: "أرز بسمتي", price: 25000, quantity: 2, total: 50000 },
                    { productId: 102, name: "سكر أبيض", price: 18000, quantity: 1, total: 18000 }
                ],
                subtotal: 68000,
                deliveryFee: 5000,
                total: 73000,
                paymentMethod: "cash",
                paymentStatus: "pending",
                orderStatus: "pending",
                customerNotes: "يرجى التوصيل قبل الساعة 6 مساءً",
                deliveryAddress: "يبرود، حي الروضة، شارع الملك فهد",
                customerPhone: "0944123456",
                customerName: "أحمد محمد",
                driverId: null,
                estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
        
        // حفظ البيانات
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('stores', JSON.stringify(stores));
        localStorage.setItem('categories', JSON.stringify(categories));
        localStorage.setItem('products', JSON.stringify(products));
        localStorage.setItem('orders', JSON.stringify(orders));
        localStorage.setItem('reviews', JSON.stringify([]));
        localStorage.setItem('favorites', JSON.stringify([]));
        localStorage.setItem('coupons', JSON.stringify([]));
    }
    
    // دوال CRUD للمستخدمين
    async getUserById(id) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        return users.find(user => user.id === id);
    }
    
    async getUserByEmail(email) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        return users.find(user => user.email === email);
    }
    
    async createUser(userData) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        
        const user = {
            id: newId,
            ...userData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));
        return user;
    }
    
    async updateUser(id, updates) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const index = users.findIndex(user => user.id === id);
        
        if (index !== -1) {
            users[index] = {
                ...users[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem('users', JSON.stringify(users));
            return users[index];
        }
        
        return null;
    }
    
    // دوال CRUD للمتاجر
    async getStoreById(id) {
        const stores = JSON.parse(localStorage.getItem('stores')) || [];
        return stores.find(store => store.id === id);
    }
    
    async getStoresByCategory(category) {
        const stores = JSON.parse(localStorage.getItem('stores')) || [];
        return stores.filter(store => store.category === category && store.isActive);
    }
    
    async getFeaturedStores() {
        const stores = JSON.parse(localStorage.getItem('stores')) || [];
        return stores.filter(store => store.isActive).slice(0, 6);
    }
    
    async createStore(storeData) {
        const stores = JSON.parse(localStorage.getItem('stores')) || [];
        const newId = stores.length > 0 ? Math.max(...stores.map(s => s.id)) + 1 : 1;
        
        const store = {
            id: newId,
            ...storeData,
            rating: 0,
            totalOrders: 0,
            isActive: true,
            isVerified: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        stores.push(store);
        localStorage.setItem('stores', JSON.stringify(stores));
        
        // إنشاء مستخدم للمتجر
        await this.createUser({
            name: storeData.name,
            email: `${storeData.name.replace(/\s+/g, '').toLowerCase()}@yabroud.com`,
            phone: storeData.phone,
            password: "123456",
            role: "store",
            storeId: newId
        });
        
        return store;
    }
    
    async updateStore(id, updates) {
        const stores = JSON.parse(localStorage.getItem('stores')) || [];
        const index = stores.findIndex(store => store.id === id);
        
        if (index !== -1) {
            stores[index] = {
                ...stores[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem('stores', JSON.stringify(stores));
            return stores[index];
        }
        
        return null;
    }
    
    // دوال CRUD للمنتجات
    async getProductsByStore(storeId) {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        return products.filter(product => product.storeId === storeId && product.isAvailable);
    }
    
    async getProductById(id) {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        return products.find(product => product.id === id);
    }
    
    async createProduct(productData) {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 101;
        
        const product = {
            id: newId,
            ...productData,
            rating: 0,
            totalSales: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        products.push(product);
        localStorage.setItem('products', JSON.stringify(products));
        return product;
    }
    
    async updateProduct(id, updates) {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        const index = products.findIndex(product => product.id === id);
        
        if (index !== -1) {
            products[index] = {
                ...products[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem('products', JSON.stringify(products));
            return products[index];
        }
        
        return null;
    }
    
    async deleteProduct(id) {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        const filteredProducts = products.filter(product => product.id !== id);
        localStorage.setItem('products', JSON.stringify(filteredProducts));
        return true;
    }
    
    // دوال CRUD للطلبات
    async createOrder(orderData) {
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const orderId = `ORD-${new Date().getFullYear()}-${(orders.length + 1).toString().padStart(3, '0')}`;
        
        const order = {
            id: orderId,
            ...orderData,
            orderStatus: "pending",
            paymentStatus: "pending",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // تحديث إحصائيات المتجر
        const store = await this.getStoreById(orderData.storeId);
        if (store) {
            store.totalOrders += 1;
            await this.updateStore(store.id, { totalOrders: store.totalOrders });
        }
        
        return order;
    }
    
    async getOrdersByUser(userId) {
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        return orders.filter(order => order.userId === userId).sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }
    
    async getOrdersByStore(storeId) {
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        return orders.filter(order => order.storeId === storeId).sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }
    
    async updateOrderStatus(orderId, status) {
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const index = orders.findIndex(order => order.id === orderId);
        
        if (index !== -1) {
            orders[index].orderStatus = status;
            orders[index].updatedAt = new Date().toISOString();
            localStorage.setItem('orders', JSON.stringify(orders));
            return orders[index];
        }
        
        return null;
    }
    
    // دوال البحث
    async searchProducts(query) {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        return products.filter(product => 
            product.name.includes(query) || 
            product.description.includes(query) ||
            product.tags?.some(tag => tag.includes(query))
        );
    }
    
    async searchStores(query) {
        const stores = JSON.parse(localStorage.getItem('stores')) || [];
        return stores.filter(store => 
            store.name.includes(query) || 
            store.description.includes(query) ||
            store.address.includes(query)
        );
    }
    
    // إحصائيات
    async getDashboardStats(userId) {
        const user = await this.getUserById(userId);
        let stats = {};
        
        if (user.role === 'customer') {
            const orders = await this.getOrdersByUser(userId);
            stats = {
                totalOrders: orders.length,
                pendingOrders: orders.filter(o => o.orderStatus === 'pending').length,
                completedOrders: orders.filter(o => o.orderStatus === 'delivered').length,
                totalSpent: orders.reduce((sum, order) => sum + order.total, 0)
            };
        } else if (user.role === 'store') {
            const store = await this.getStoreById(user.storeId);
            const orders = await this.getOrdersByStore(user.storeId);
            const products = await this.getProductsByStore(user.storeId);
            
            stats = {
                totalOrders: orders.length,
                pendingOrders: orders.filter(o => o.orderStatus === 'pending').length,
                completedOrders: orders.filter(o => o.orderStatus === 'delivered').length,
                totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
                totalProducts: products.length,
                lowStockProducts: products.filter(p => p.stock <= p.lowStock).length
            };
        }
        
        return stats;
    }
}

// إنشاء مثيل قاعدة البيانات
const db = new LocalDatabase();
window.db = db;

// دوال مساعدة
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SY', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatPrice(price) {
    if (price >= 1000000) {
        return (price / 1000000).toFixed(2) + ' مليون ل.س';
    } else if (price >= 1000) {
        return (price / 1000).toFixed(1) + ' ألف ل.س';
    }
    return price.toLocaleString('ar-SY') + ' ل.س';
}

// تصدير الوظائف
if (typeof module !== 'undefined') {
    module.exports = { db, formatDate, formatPrice };
}