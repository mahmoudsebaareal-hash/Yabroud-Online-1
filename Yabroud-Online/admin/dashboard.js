/**
 * لوحة تحكم إدارة يبرود أونلاين
 */

class AdminDashboard {
    constructor() {
        this.currentDate = new Date();
        this.orders = [];
        this.stores = [];
        this.users = [];
        this.charts = {};
        
        this.init();
    }
    
    init() {
        this.updateDateTime();
        this.loadData();
        this.setupEventListeners();
        this.renderStats();
        this.renderRecentOrders();
        this.renderNewStores();
        this.initCharts();
        
        // تحديث الوقت كل دقيقة
        setInterval(() => this.updateDateTime(), 60000);
    }
    
    updateDateTime() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        
        document.getElementById('currentDateTime').textContent = 
            now.toLocaleDateString('ar-SY', options);
    }
    
    loadData() {
        // تحميل البيانات من localStorage أو API
        this.orders = JSON.parse(localStorage.getItem('all_orders')) || this.generateSampleOrders();
        this.stores = JSON.parse(localStorage.getItem('stores')) || this.generateSampleStores();
        this.users = JSON.parse(localStorage.getItem('users')) || this.generateSampleUsers();
    }
    
    generateSampleOrders() {
        // توليد بيانات تجريبية للطلبات
        const neighborhoods = ['حي القامعية', 'حي الصالحية', 'حي القاعة'];
        const stores = ['بقالة أبو أحمد', 'مطعم الرفاعي', 'صيدلية الحياة', 'فرن أبو العبد'];
        const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
        
        return Array.from({ length: 100 }, (_, i) => ({
            id: `ORD-${2000 + i}`,
            customerName: `عميل ${i + 1}`,
            storeName: stores[Math.floor(Math.random() * stores.length)],
            neighborhood: neighborhoods[Math.floor(Math.random() * neighborhoods.length)],
            amount: Math.floor(Math.random() * 100000) + 10000,
            status: statuses[Math.floor(Math.random() * statuses.length)],
            date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            items: Math.floor(Math.random() * 5) + 1
        }));
    }
    
    generateSampleStores() {
        return [
            { id: 1, name: 'بقالة أبو أحمد', owner: 'أحمد العلي', status: 'active', joinDate: '2024-01-15' },
            { id: 2, name: 'مطعم الرفاعي', owner: 'محمد الرفاعي', status: 'active', joinDate: '2024-01-20' },
            { id: 3, name: 'صيدلية الحياة', owner: 'د. وسام شحادة', status: 'active', joinDate: '2024-01-25' },
            { id: 4, name: 'فرن أبو العبد', owner: 'عبد الكريم', status: 'active', joinDate: '2024-02-01' },
            { id: 5, name: 'سوق الخضار الطازج', owner: 'أسرة الحلبي', status: 'pending', joinDate: '2024-02-05' }
        ];
    }
    
    generateSampleUsers() {
        return Array.from({ length: 1200 }, (_, i) => ({
            id: i + 1,
            name: `مستخدم ${i + 1}`,
            neighborhood: ['حي القامعية', 'حي الصالحية', 'حي القاعة'][Math.floor(Math.random() * 3)],
            joinDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
            orders: Math.floor(Math.random() * 20)
        }));
    }
    
    setupEventListeners() {
        // تحديث الفلتر الزمني
        document.getElementById('chartPeriod')?.addEventListener('change', (e) => {
            this.updateOrdersChart(parseInt(e.target.value));
        });
        
        // الإشعارات
        document.querySelector('.notifications')?.addEventListener('click', () => {
            this.showNotifications();
        });
    }
    
    renderStats() {
        const today = new Date().toISOString().split('T')[0];
        
        // إجمالي الإيرادات
        const totalRevenue = this.orders.reduce((sum, order) => sum + order.amount, 0);
        document.getElementById('totalRevenue').textContent = this.formatCurrency(totalRevenue);
        
        // إجمالي الطلبات
        document.getElementById('totalOrders').textContent = this.orders.length;
        
        // المحلات النشطة
        const activeStores = this.stores.filter(store => store.status === 'active').length;
        document.getElementById('activeStores').textContent = activeStores;
        
        // المستخدمين النشطين (الذين قاموا بطلب في آخر 30 يوم)
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const activeUsers = this.users.filter(user => 
            new Date(user.lastOrder || user.joinDate) > thirtyDaysAgo
        ).length;
        document.getElementById('activeUsers').textContent = activeUsers;
    }
    
    renderRecentOrders() {
        const tbody = document.getElementById('recentOrders');
        if (!tbody) return;
        
        const recent = [...this.orders]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 10);
        
        tbody.innerHTML = recent.map(order => `
            <tr>
                <td><strong>${order.id}</strong></td>
                <td>${order.customerName}</td>
                <td>${order.storeName}</td>
                <td>${this.formatCurrency(order.amount)}</td>
                <td>
                    <span class="status-badge ${order.status}">
                        ${this.getStatusText(order.status)}
                    </span>
                </td>
                <td>${this.formatDate(order.date)}</td>
                <td>
                    <button class="btn-icon view" onclick="viewOrderDetails('${order.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    renderNewStores() {
        const container = document.getElementById('newStores');
        if (!container) return;
        
        const newStores = [...this.stores]
            .sort((a, b) => new Date(b.joinDate) - new Date(a.joinDate))
            .slice(0, 4);
        
        container.innerHTML = newStores.map(store => `
            <div class="store-card">
                <div class="store-icon">
                    <i class="fas fa-store"></i>
                </div>
                <div class="store-info">
                    <h4>${store.name}</h4>
                    <p>${store.owner}</p>
                    <div class="store-meta">
                        <span class="store-status ${store.status}">
                            ${store.status === 'active' ? 'نشط' : 'قيد المراجعة'}
                        </span>
                        <span class="store-date">
                            ${this.formatDate(store.joinDate)}
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    initCharts() {
        this.initOrdersChart();
        this.initNeighborhoodsChart();
        this.initRevenueChart();
        this.renderTopStores();
    }
    
    initOrdersChart() {
        const ctx = document.getElementById('ordersChart');
        if (!ctx) return;
        
        const days = 7;
        const data = this.getOrdersDataForPeriod(days);
        
        this.charts.orders = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'عدد الطلبات',
                    data: data.values,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value;
                            }
                        }
                    }
                }
            }
        });
    }
    
    initNeighborhoodsChart() {
        const ctx = document.getElementById('neighborhoodsChart');
        if (!ctx) return;
        
        const neighborhoods = ['حي القامعية', 'حي الصالحية', 'حي القاعة'];
        const counts = neighborhoods.map(neighborhood => 
            this.orders.filter(order => order.neighborhood === neighborhood).length
        );
        
        this.charts.neighborhoods = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: neighborhoods,
                datasets: [{
                    data: counts,
                    backgroundColor: [
                        '#10b981',
                        '#3b82f6',
                        '#f59e0b'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    initRevenueChart() {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;
        
        const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'];
        const revenues = months.map((_, index) => 
            this.orders
                .filter(order => new Date(order.date).getMonth() === index)
                .reduce((sum, order) => sum + order.amount, 0)
        );
        
        this.charts.revenue = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [{
                    label: 'الإيرادات',
                    data: revenues,
                    backgroundColor: '#10b981'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString() + ' ل.س';
                            }
                        }
                    }
                }
            }
        });
    }
    
    renderTopStores() {
        const container = document.getElementById('topStores');
        if (!container) return;
        
        // حساب عدد الطلبات لكل محل
        const storeOrders = {};
        this.orders.forEach(order => {
            storeOrders[order.storeName] = (storeOrders[order.storeName] || 0) + 1;
        });
        
        const topStores = Object.entries(storeOrders)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
        
        container.innerHTML = topStores.map(([store, count], index) => `
            <div class="top-store-item">
                <div class="store-rank">${index + 1}</div>
                <div class="store-name">${store}</div>
                <div class="store-orders">${count} طلب</div>
                <div class="progress-bar">
                    <div class="progress" style="width: ${(count / topStores[0][1]) * 100}%"></div>
                </div>
            </div>
        `).join('');
    }
    
    getOrdersDataForPeriod(days) {
        const labels = [];
        const values = [];
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            labels.push(this.formatDateShort(dateStr));
            
            const count = this.orders.filter(order => 
                order.date.startsWith(dateStr)
            ).length;
            
            values.push(count);
        }
        
        return { labels, values };
    }
    
    updateOrdersChart(days) {
        if (!this.charts.orders) return;
        
        const data = this.getOrdersDataForPeriod(days);
        
        this.charts.orders.data.labels = data.labels;
        this.charts.orders.data.datasets[0].data = data.values;
        this.charts.orders.update();
    }
    
    showNotifications() {
        const modal = document.getElementById('notificationsModal');
        const list = document.getElementById('notificationsList');
        
        const notifications = [
            { id: 1, title: 'طلب جديد', message: 'طلب جديد من بقالة أبو أحمد', time: 'منذ 5 دقائق', read: false },
            { id: 2, title: 'محل جديد', message: 'تم إضافة محل جديد: سوق الخضار الطازج', time: 'منذ ساعة', read: false },
            { id: 3, title: 'تقرير المبيعات', message: 'تقرير مبيعات الشهر جاهز للتحميل', time: 'منذ يوم', read: true }
        ];
        
        list.innerHTML = notifications.map(notif => `
            <div class="notification-item ${notif.read ? 'read' : 'unread'}">
                <div class="notification-icon">
                    <i class="fas fa-bell"></i>
                </div>
                <div class="notification-content">
                    <h4>${notif.title}</h4>
                    <p>${notif.message}</p>
                    <span class="notification-time">${notif.time}</span>
                </div>
                ${!notif.read ? '<div class="unread-dot"></div>' : ''}
            </div>
        `).join('');
        
        modal.style.display = 'block';
    }
    
    formatCurrency(amount) {
        if (amount >= 1000000) {
            return (amount / 1000000).toFixed(1) + ' مليون ل.س';
        } else if (amount >= 1000) {
            return (amount / 1000).toFixed(0) + ' ألف ل.س';
        }
        return amount.toLocaleString('ar-SY') + ' ل.س';
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SY', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }
    
    formatDateShort(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SY', {
            day: 'numeric',
            month: 'short'
        });
    }
    
    getStatusText(status) {
        const statusMap = {
            'pending': 'قيد الانتظار',
            'confirmed': 'مؤكدة',
            'preparing': 'قيد التحضير',
            'ready': 'جاهزة للتسليم',
            'delivered': 'تم التسليم',
            'cancelled': 'ملغية'
        };
        
        return statusMap[status] || status;
    }
}

// تهيئة لوحة التحكم
let adminDashboard;

document.addEventListener('DOMContentLoaded', () => {
    adminDashboard = new AdminDashboard();
});

// دوال عامة
function viewOrderDetails(orderId) {
    alert(`عرض تفاصيل الطلب ${orderId}`);
    // في التطبيق الحقيقي: فتح صفحة تفاصيل الطلب
}

function markAllAsRead() {
    document.querySelectorAll('.notification-item').forEach(item => {
        item.classList.add('read');
        item.classList.remove('unread');
        item.querySelector('.unread-dot')?.remove();
    });
    
    // إغلاق النموذج بعد 2 ثانية
    setTimeout(() => {
        document.getElementById('notificationsModal').style.display = 'none';
    }, 2000);
}

function logout() {
    if (confirm('هل تريد تسجيل الخروج؟')) {
        localStorage.removeItem('admin_token');
        window.location.href = '../index.html';
    }
}

// إغلاق النموذج عند النقر خارج المحتوى
window.addEventListener('click', (e) => {
    const modal = document.getElementById('notificationsModal');
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});