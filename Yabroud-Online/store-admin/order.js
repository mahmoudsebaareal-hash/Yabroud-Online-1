/**
 * نظام إدارة الطلبات للمحلات
 * يبرود أونلاين
 */

class OrderManager {
    constructor() {
        this.orders = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.currentFilter = 'all';
        this.currentOrder = null;
        
        this.init();
    }
    
    init() {
        this.loadOrders();
        this.setupEventListeners();
        this.updateStats();
        this.renderOrdersTable();
    }
    
    setupEventListeners() {
        // تحديد/إلغاء تحديد الكل
        document.getElementById('selectAll')?.addEventListener('change', (e) => {
            this.toggleSelectAll(e.target.checked);
        });
        
        // فلترة الطلبات
        document.getElementById('orderFilter')?.addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.currentPage = 1;
            this.renderOrdersTable();
        });
    }
    
    loadOrders() {
        // تحميل الطلبات من localStorage أو API
        const savedOrders = localStorage.getItem('store_orders');
        
        if (savedOrders) {
            this.orders = JSON.parse(savedOrders);
        } else {
            // بيانات تجريبية
            this.orders = this.generateSampleOrders();
            this.saveOrders();
        }
    }
    
    generateSampleOrders() {
        const neighborhoods = ['حي القامعية', 'حي الصالحية', 'حي القاعة'];
        const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
        const customers = ['أحمد محمد', 'سارة علي', 'خالد حسن', 'فاطمة عمر', 'محمود خالد'];
        
        return Array.from({ length: 25 }, (_, i) => {
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const subtotal = Math.floor(Math.random() * 50000) + 10000;
            const deliveryFee = Math.floor(Math.random() * 5000) + 3000;
            
            return {
                id: `ORD-${1000 + i}`,
                customerName: customers[Math.floor(Math.random() * customers.length)],
                customerPhone: `09${Math.floor(Math.random() * 900000000) + 100000000}`,
                customerAddress: `شارع ${i + 1}`,
                customerNeighborhood: neighborhoods[Math.floor(Math.random() * neighborhoods.length)],
                orderDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
                deliveryTime: ['30-45 دقيقة', '45-60 دقيقة', 'ساعة'][Math.floor(Math.random() * 3)],
                paymentMethod: ['نقدي', 'تحويل بنكي'][Math.floor(Math.random() * 2)],
                notes: i % 3 === 0 ? 'يرجى ترك الطلب عند البوابة' : '',
                status: status,
                subtotal: subtotal,
                deliveryFee: deliveryFee,
                total: subtotal + deliveryFee,
                items: this.generateOrderItems()
            };
        });
    }
    
    generateOrderItems() {
        const products = [
            { name: 'أرز بسمتي', price: 25000, unit: 'كيلو' },
            { name: 'سكر أبيض', price: 18000, unit: 'كيلو' },
            { name: 'زيت زيتون', price: 45000, unit: 'لتر' },
            { name: 'شاي أحمد', price: 22000, unit: 'علبة' },
            { name: 'معكرونة', price: 8000, unit: 'كيلو' }
        ];
        
        const itemCount = Math.floor(Math.random() * 3) + 1;
        const selectedProducts = [];
        
        for (let i = 0; i < itemCount; i++) {
            const product = products[Math.floor(Math.random() * products.length)];
            const quantity = Math.floor(Math.random() * 3) + 1;
            
            selectedProducts.push({
                name: product.name,
                price: product.price,
                quantity: quantity,
                total: product.price * quantity,
                unit: product.unit
            });
        }
        
        return selectedProducts;
    }
    
    saveOrders() {
        localStorage.setItem('store_orders', JSON.stringify(this.orders));
    }
    
    getFilteredOrders() {
        if (this.currentFilter === 'all') {
            return this.orders;
        }
        
        return this.orders.filter(order => order.status === this.currentFilter);
    }
    
    getPaginatedOrders() {
        const filtered = this.getFilteredOrders();
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        
        return filtered.slice(startIndex, endIndex);
    }
    
    renderOrdersTable() {
        const tbody = document.getElementById('ordersTableBody');
        if (!tbody) return;
        
        const orders = this.getPaginatedOrders();
        
        tbody.innerHTML = orders.map(order => `
            <tr data-order-id="${order.id}">
                <td><input type="checkbox" class="order-checkbox" value="${order.id}"></td>
                <td>
                    <strong>${order.id}</strong>
                    ${order.notes ? '<br><small class="text-muted">' + order.notes + '</small>' : ''}
                </td>
                <td>
                    <strong>${order.customerName}</strong><br>
                    <small>${order.customerPhone}</small>
                </td>
                <td>${this.formatDate(order.orderDate)}</td>
                <td>${this.formatCurrency(order.total)}</td>
                <td>
                    <span class="status-badge ${order.status}">
                        ${this.getStatusText(order.status)}
                    </span>
                </td>
                <td>
                    <button class="btn-icon view" onclick="orderManager.viewOrder('${order.id}')" title="عرض">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon edit" onclick="orderManager.editOrder('${order.id}')" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon print" onclick="orderManager.printOrder('${order.id}')" title="طباعة">
                        <i class="fas fa-print"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
        this.updatePageInfo();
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
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SY', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    formatCurrency(amount) {
        return new Intl.NumberFormat('ar-SY').format(amount) + ' ل.س';
    }
    
    updatePageInfo() {
        const filtered = this.getFilteredOrders();
        const totalPages = Math.ceil(filtered.length / this.itemsPerPage);
        const pageInfo = document.getElementById('pageInfo');
        
        if (pageInfo) {
            pageInfo.textContent = `الصفحة ${this.currentPage} من ${totalPages}`;
        }
    }
    
    changePage(direction) {
        const filtered = this.getFilteredOrders();
        const totalPages = Math.ceil(filtered.length / this.itemsPerPage);
        
        const newPage = this.currentPage + direction;
        
        if (newPage >= 1 && newPage <= totalPages) {
            this.currentPage = newPage;
            this.renderOrdersTable();
        }
    }
    
    searchOrders() {
        const searchTerm = document.getElementById('orderSearch')?.value.toLowerCase() || '';
        
        if (!searchTerm) {
            this.currentPage = 1;
            this.renderOrdersTable();
            return;
        }
        
        const filtered = this.orders.filter(order => 
            order.id.toLowerCase().includes(searchTerm) ||
            order.customerName.toLowerCase().includes(searchTerm) ||
            order.customerPhone.includes(searchTerm)
        );
        
        // عرض النتائج
        const tbody = document.getElementById('ordersTableBody');
        if (tbody) {
            tbody.innerHTML = filtered.map(order => `
                <tr data-order-id="${order.id}">
                    <td><input type="checkbox" class="order-checkbox" value="${order.id}"></td>
                    <td><strong>${order.id}</strong></td>
                    <td>
                        <strong>${order.customerName}</strong><br>
                        <small>${order.customerPhone}</small>
                    </td>
                    <td>${this.formatDate(order.orderDate)}</td>
                    <td>${this.formatCurrency(order.total)}</td>
                    <td>
                        <span class="status-badge ${order.status}">
                            ${this.getStatusText(order.status)}
                        </span>
                    </td>
                    <td>
                        <button class="btn-icon view" onclick="orderManager.viewOrder('${order.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }
    
    filterOrders() {
        this.currentPage = 1;
        this.renderOrdersTable();
        this.updateStats();
    }
    
    updateStats() {
        const today = new Date().toISOString().split('T')[0];
        
        const pendingCount = this.orders.filter(o => o.status === 'pending').length;
        const todayOrders = this.orders.filter(o => o.orderDate.startsWith(today));
        const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
        const avgOrder = this.orders.length > 0 ? 
            Math.round(this.orders.reduce((sum, order) => sum + order.total, 0) / this.orders.length) : 0;
        
        document.getElementById('pendingCount').textContent = pendingCount;
        document.getElementById('todayCount').textContent = todayOrders.length;
        document.getElementById('todayRevenue').textContent = this.formatCurrency(todayRevenue);
        document.getElementById('avgOrder').textContent = this.formatCurrency(avgOrder);
    }
    
    viewOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        this.currentOrder = order;
        this.showOrderDetails(order);
    }
    
    showOrderDetails(order) {
        // ملء معلومات العميل
        document.getElementById('orderNumber').textContent = order.id;
        document.getElementById('customerName').textContent = order.customerName;
        document.getElementById('customerPhone').textContent = order.customerPhone;
        document.getElementById('customerAddress').textContent = order.customerAddress;
        document.getElementById('customerNeighborhood').textContent = order.customerNeighborhood;
        
        // ملء معلومات الطلب
        document.getElementById('orderDate').textContent = this.formatDate(order.orderDate);
        document.getElementById('deliveryTime').textContent = order.deliveryTime;
        document.getElementById('paymentMethod').textContent = order.paymentMethod;
        document.getElementById('orderNotes').textContent = order.notes || 'لا توجد ملاحظات';
        
        // ملء المنتجات
        const itemsBody = document.getElementById('orderItemsBody');
        itemsBody.innerHTML = order.items.map(item => `
            <tr>
                <td>${item.name} (${item.unit})</td>
                <td>${item.quantity}</td>
                <td>${this.formatCurrency(item.price)}</td>
                <td>${this.formatCurrency(item.total)}</td>
            </tr>
        `).join('');
        
        // ملء المجاميع
        document.getElementById('subtotal').textContent = this.formatCurrency(order.subtotal);
        document.getElementById('deliveryFee').textContent = this.formatCurrency(order.deliveryFee);
        document.getElementById('orderTotal').textContent = this.formatCurrency(order.total);
        
        // ملء مسار الطلب
        this.renderOrderTimeline(order);
        
        // إظهار النموذج
        document.getElementById('orderDetailsModal').style.display = 'block';
    }
    
    renderOrderTimeline(order) {
        const timeline = document.getElementById('orderTimeline');
        const steps = [
            { status: 'pending', icon: 'fas fa-clock', text: 'تم استلام الطلب', time: order.orderDate },
            { status: 'confirmed', icon: 'fas fa-check', text: 'تم تأكيد الطلب', time: order.orderDate },
            { status: 'preparing', icon: 'fas fa-utensils', text: 'قيد التحضير', time: '' },
            { status: 'ready', icon: 'fas fa-check-circle', text: 'جاهز للتسليم', time: '' },
            { status: 'delivered', icon: 'fas fa-home', text: 'تم التسليم', time: '' }
        ];
        
        timeline.innerHTML = steps.map((step, index) => {
            const isActive = this.isStepActive(order.status, step.status);
            const isCompleted = this.isStepCompleted(order.status, step.status);
            
            return `
                <div class="timeline-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}">
                    <div class="step-icon">
                        <i class="${step.icon}"></i>
                    </div>
                    <div class="step-content">
                        <h5>${step.text}</h5>
                        ${step.time ? `<p>${this.formatDate(step.time)}</p>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    isStepActive(orderStatus, stepStatus) {
        const statusOrder = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];
        const orderIndex = statusOrder.indexOf(orderStatus);
        const stepIndex = statusOrder.indexOf(stepStatus);
        
        return stepIndex <= orderIndex;
    }
    
    isStepCompleted(orderStatus, stepStatus) {
        const statusOrder = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];
        const orderIndex = statusOrder.indexOf(orderStatus);
        const stepIndex = statusOrder.indexOf(stepStatus);
        
        return stepIndex < orderIndex;
    }
    
    closeOrderDetails() {
        document.getElementById('orderDetailsModal').style.display = 'none';
    }
    
    updateOrderStatus(newStatus) {
        if (!this.currentOrder) return;
        
        const orderIndex = this.orders.findIndex(o => o.id === this.currentOrder.id);
        if (orderIndex === -1) return;
        
        this.orders[orderIndex].status = newStatus;
        this.currentOrder.status = newStatus;
        
        this.saveOrders();
        this.renderOrdersTable();
        this.updateStats();
        this.showOrderDetails(this.currentOrder);
        
        alert(`تم تحديث حالة الطلب ${this.currentOrder.id} إلى "${this.getStatusText(newStatus)}"`);
    }
    
    toggleSelectAll(checked) {
        const checkboxes = document.querySelectorAll('.order-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = checked;
        });
    }
    
    printOrders() {
        const selectedOrders = Array.from(document.querySelectorAll('.order-checkbox:checked'))
            .map(cb => cb.value);
        
        if (selectedOrders.length === 0) {
            alert('الرجاء اختيار طلبات للطباعة');
            return;
        }
        
        const ordersToPrint = this.orders.filter(order => 
            selectedOrders.includes(order.id)
        );
        
        // إنشاء محتوى الطباعة
        const printContent = this.generatePrintContent(ordersToPrint);
        
        // طباعة
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    }
    
    generatePrintContent(orders) {
        return `
            <!DOCTYPE html>
            <html dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>طباعة الطلبات - يبرود أونلاين</title>
                <style>
                    body { font-family: 'Cairo', sans-serif; padding: 20px; }
                    h1 { color: #10b981; text-align: center; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border: 1px solid #ddd; padding: 10px; text-align: center; }
                    th { background-color: #f0fdf4; }
                    .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
                    .store-info { text-align: right; }
                    .print-date { text-align: left; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="store-info">
                        <h2>بقالة أبو أحمد</h2>
                        <p>يبرود أونلاين</p>
                    </div>
                    <div class="print-date">
                        <p>تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SY')}</p>
                    </div>
                </div>
                
                <h1>كشف الطلبات المحددة</h1>
                
                <table>
                    <thead>
                        <tr>
                            <th>رقم الطلب</th>
                            <th>العميل</th>
                            <th>التاريخ</th>
                            <th>المبلغ</th>
                            <th>الحالة</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map(order => `
                            <tr>
                                <td>${order.id}</td>
                                <td>${order.customerName}</td>
                                <td>${this.formatDate(order.orderDate)}</td>
                                <td>${this.formatCurrency(order.total)}</td>
                                <td>${this.getStatusText(order.status)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                
                <div style="margin-top: 40px;">
                    <p><strong>إجمالي عدد الطلبات:</strong> ${orders.length}</p>
                    <p><strong>إجمالي المبالغ:</strong> ${this.formatCurrency(orders.reduce((sum, o) => sum + o.total, 0))}</p>
                </div>
            </body>
            </html>
        `;
    }
}

// تهيئة نظام إدارة الطلبات
let orderManager;

document.addEventListener('DOMContentLoaded', () => {
    orderManager = new OrderManager();
    
    // إغلاق النموذج عند النقر خارج المحتوى
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('orderDetailsModal');
        if (e.target === modal) {
            orderManager.closeOrderDetails();
        }
    });
});

// دوال عامة للاستخدام في HTML
function filterOrders() {
    orderManager?.filterOrders();
}

function searchOrders() {
    orderManager?.searchOrders();
}

function changePage(direction) {
    orderManager?.changePage(direction);
}

function printOrders() {
    orderManager?.printOrders();
}

function closeOrderDetails() {
    orderManager?.closeOrderDetails();
}

function updateOrderStatus(status) {
    orderManager?.updateOrderStatus(status);
}

function logout() {
    if (confirm('هل تريد تسجيل الخروج؟')) {
        localStorage.removeItem('current_store');
        window.location.href = '../index.html';
    }
}