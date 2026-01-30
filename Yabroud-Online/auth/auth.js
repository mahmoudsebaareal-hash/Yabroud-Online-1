// نظام المصادقة - يبرود أونلاين

class AuthSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('yabroud_users')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('current_user')) || null;
        this.verificationCode = null;
        this.countdownInterval = null;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
    }
    
    setupEventListeners() {
        // عرض/إخفاء كلمة المرور
        const togglePassword = document.getElementById('togglePassword');
        const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirmPassword');
        
        togglePassword?.addEventListener('click', () => {
            this.togglePasswordVisibility(passwordInput, togglePassword);
        });
        
        toggleConfirmPassword?.addEventListener('click', () => {
            this.togglePasswordVisibility(confirmPasswordInput, toggleConfirmPassword);
        });
        
        // إرسال نموذج التسجيل
        const registerForm = document.getElementById('registerForm');
        registerForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegistration();
        });
        
        // التحقق من الرمز
        const verifyBtn = document.getElementById('verifyBtn');
        verifyBtn?.addEventListener('click', () => {
            this.verifyPhoneCode();
        });
        
        // إعادة إرسال الرمز
        const resendBtn = document.getElementById('resendCode');
        resendBtn?.addEventListener('click', () => {
            this.resendVerificationCode();
        });
        
        // تعديل الرقم
        const editPhoneBtn = document.getElementById('editPhone');
        editPhoneBtn?.addEventListener('click', () => {
            this.closeVerificationModal();
        });
        
        // التحقق من كود الإحالة أثناء الكتابة
        const referralInput = document.getElementById('referralCode');
        referralInput?.addEventListener('input', (e) => {
            this.validateReferralCode(e.target.value);
        });
        
        // إدخال كود التحقق
        this.setupCodeInputs();
    }
    
    togglePasswordVisibility(inputElement, toggleButton) {
        const type = inputElement.getAttribute('type') === 'password' ? 'text' : 'password';
        inputElement.setAttribute('type', type);
        
        const icon = toggleButton.querySelector('i');
        icon.className = type === 'password' ? 'far fa-eye' : 'far fa-eye-slash';
    }
    
    // دالة التحقق من رقم الهاتف المعدلة
    validatePhone(phone) {
        // إزالة جميع المسافات، الشرطات، والأصفار الزائدة
        const cleaned = phone.replace(/\s+|-|\(|\)/g, '');
        
        // تحقق من جميع التنسيقات الممكنة للهاتف السوري
        const phoneRegex = /^(09\d{8}|9\d{8}|\+9639\d{8}|009639\d{8}|09\d{1,8}|9\d{1,8})$/;
        
        return phoneRegex.test(cleaned);
    }

    // دالة معالجة رقم الهاتف لجميع التنسيقات
    normalizePhone(phone) {
        // إزالة جميع الأحرف غير الرقمية
        let cleaned = phone.replace(/\D/g, '');
        
        // إذا بدأ بـ 963 (مفتاح الدولة بدون +)
        if (cleaned.startsWith('963')) {
            cleaned = cleaned.substring(3);
        }
        
        // إذا بدأ بـ 0 أزله
        if (cleaned.startsWith('0')) {
            cleaned = cleaned.substring(1);
        }
        
        // تأكد من أن الرقم يبدأ بـ 9
        if (!cleaned.startsWith('9')) {
            return null;
        }
        
        // تأكد من الطول المناسب (9 أرقام)
        if (cleaned.length === 9) {
            return cleaned;
        }
        
        return null;
    }

    // تحديث دالة handleRegistration
    async handleRegistration() {
        const formData = {
            // ... البيانات الأخرى
            phone: this.normalizePhone(document.getElementById('phone').value.trim()),
            // ... باقي البيانات
        };
        
        // تحقق من رقم الهاتف
        if (!formData.phone) {
            this.showError('phoneError', 'رقم الهاتف غير صحيح. يرجى إدخال رقم سوري صحيح');
            isValid = false;
        }
    }
    
    validateEmail(email) {
        if (!email) return true; // البريد اختياري
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    validatePassword(password) {
        return password.length >= 6;
    }
    
    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }
    
    hideError(elementId) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    }
    
    validateReferralCode(code) {
        if (!code) return true;
        
        // كودات إحالة وهمية للاختبار
        const validCodes = ['YABROUD100', 'WELCOME500', 'SHOP200', 'NEW300'];
        return validCodes.includes(code.toUpperCase());
    }
    
    async handleRegistration() {
        // جمع البيانات
        const formData = {
            fullName: document.getElementById('fullName').value.trim(),
            phone: '09' + document.getElementById('phone').value.trim(),
            email: document.getElementById('email').value.trim(),
            password: document.getElementById('password').value,
            confirmPassword: document.getElementById('confirmPassword').value,
            address: document.getElementById('address').value.trim(),
            neighborhood: document.getElementById('neighborhood').value,
            referralCode: document.getElementById('referralCode').value.trim(),
            accountType: document.querySelector('input[name="accountType"]:checked').value,
            terms: document.getElementById('terms').checked,
            newsletter: document.getElementById('newsletter').checked,
            createdAt: new Date().toISOString()
        };
        
        // إعادة تعيين الأخطاء
        const errorIds = ['fullNameError', 'phoneError', 'emailError', 'passwordError', 
                         'confirmPasswordError', 'addressError', 'neighborhoodError', 'termsError'];
        errorIds.forEach(id => this.hideError(id));
        
        let isValid = true;
        
        // التحقق من الاسم
        if (!formData.fullName) {
            this.showError('fullNameError', 'الرجاء إدخال الاسم الكامل');
            isValid = false;
        }
        
        // التحقق من الهاتف
        if (!formData.phone) {
            this.showError('phoneError', 'الرجاء إدخال رقم الهاتف');
            isValid = false;
        } else if (!this.validatePhone(formData.phone)) {
            this.showError('phoneError', 'رقم الهاتف غير صحيح. الرجاء إدخال رقم هاتف سوري صحيح');
            isValid = false;
        } else if (this.isPhoneRegistered(formData.phone)) {
            this.showError('phoneError', 'رقم الهاتف مسجل مسبقاً. حاول تسجيل الدخول');
            isValid = false;
        }
        
        // التحقق من البريد الإلكتروني
        if (formData.email && !this.validateEmail(formData.email)) {
            this.showError('emailError', 'البريد الإلكتروني غير صحيح');
            isValid = false;
        }
        
        // التحقق من كلمة المرور
        if (!formData.password) {
            this.showError('passwordError', 'الرجاء إدخال كلمة المرور');
            isValid = false;
        } else if (!this.validatePassword(formData.password)) {
            this.showError('passwordError', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            isValid = false;
        }
        
        // التحقق من تأكيد كلمة المرور
        if (formData.password !== formData.confirmPassword) {
            this.showError('confirmPasswordError', 'كلمتا المرور غير متطابقتين');
            isValid = false;
        }
        
        // التحقق من العنوان
        if (!formData.address) {
            this.showError('addressError', 'الرجاء إدخال العنوان');
            isValid = false;
        }
        
        // التحقق من الحي
        if (!formData.neighborhood) {
            this.showError('neighborhoodError', 'الرجاء اختيار الحي');
            isValid = false;
        }
        
        // التحقق من الشروط
        if (!formData.terms) {
            this.showError('termsError', 'يجب الموافقة على الشروط والأحكام');
            isValid = false;
        }
        
        if (!isValid) {
            return;
        }
        
        // تعطيل زر التسجيل
        const registerBtn = document.getElementById('registerBtn');
        const originalText = registerBtn.innerHTML;
        registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحقق...';
        registerBtn.disabled = true;
        
        try {
            // التحقق من كود الإحالة
            let referralPoints = 0;
            if (formData.referralCode && this.validateReferralCode(formData.referralCode)) {
                referralPoints = 1000;
            }
            
            // حفظ بيانات المستخدم مؤقتاً
            sessionStorage.setItem('pending_registration', JSON.stringify({
                ...formData,
                referralPoints: referralPoints,
                points: 100 + referralPoints // 100 نقطة ترحيبية + نقاط الإحالة
            }));
            
            // إظهار نموذج التحقق
            setTimeout(() => {
                this.showVerificationModal(formData.phone);
                registerBtn.innerHTML = originalText;
                registerBtn.disabled = false;
            }, 1000);
            
        } catch (error) {
            alert('حدث خطأ أثناء التسجيل: ' + error.message);
            registerBtn.innerHTML = originalText;
            registerBtn.disabled = false;
        }
    }
    
    isPhoneRegistered(phone) {
        return this.users.some(user => user.phone === phone);
    }
    
    generateVerificationCode() {
        // توليد رمز تحقق مكون من 6 أرقام
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    
    showVerificationModal(phoneNumber) {
        // توليد رمز تحقق
        this.verificationCode = this.generateVerificationCode();
        
        // عرض الرقم في الواجهة
        document.getElementById('phoneNumber').textContent = phoneNumber;
        
        // إظهار النموذج
        document.getElementById('verificationModal').style.display = 'flex';
        
        // بدء العد التنازلي لإعادة الإرسال
        this.startCountdown();
        
        // في الواقع، هنا نرسل الرمز عبر SMS
        // هذا مجرد محاكاة
        console.log('رمز التحقق (لأغراض الاختبار):', this.verificationCode);
        
        // يمكنك تفعيل هذا في الإنتاج:
        // this.sendSMS(phoneNumber, this.verificationCode);
    }
    
    startCountdown() {
        let seconds = 60;
        const countdownElement = document.getElementById('countdown');
        const resendBtn = document.getElementById('resendCode');
        
        resendBtn.disabled = true;
        
        this.countdownInterval = setInterval(() => {
            seconds--;
            countdownElement.textContent = seconds;
            
            if (seconds <= 0) {
                clearInterval(this.countdownInterval);
                resendBtn.disabled = false;
                resendBtn.textContent = 'إعادة إرسال الرمز';
            }
        }, 1000);
    }
    
    setupCodeInputs() {
        const codeInputs = document.querySelectorAll('.code-input');
        
        codeInputs.forEach((input, index) => {
            // السماح فقط بالأرقام
            input.addEventListener('input', (e) => {
                const value = e.target.value;
                if (!/^\d*$/.test(value)) {
                    e.target.value = '';
                    return;
                }
                
                // الانتقال للحقل التالي
                if (value && index < codeInputs.length - 1) {
                    codeInputs[index + 1].focus();
                }
                
                // التحقق التلقائي عند اكتمال الرمز
                if (index === codeInputs.length - 1 && value) {
                    this.autoVerifyCode();
                }
            });
            
            // التعامل مع مفتاح backspace
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !input.value && index > 0) {
                    codeInputs[index - 1].focus();
                }
            });
        });
    }
    
    getEnteredCode() {
        const codeInputs = document.querySelectorAll('.code-input');
        let code = '';
        codeInputs.forEach(input => {
            code += input.value;
        });
        return code;
    }
    
    autoVerifyCode() {
        setTimeout(() => {
            this.verifyPhoneCode();
        }, 500);
    }
    
    verifyPhoneCode() {
        const enteredCode = this.getEnteredCode();
        
        if (enteredCode.length !== 6) {
            alert('الرجاء إدخال رمز التحقق المكون من 6 أرقام');
            return;
        }
        
        if (enteredCode === this.verificationCode) {
            this.completeRegistration();
        } else {
            alert('رمز التحقق غير صحيح. حاول مرة أخرى');
            // هز الحقول
            this.shakeCodeInputs();
        }
    }
    
    shakeCodeInputs() {
        const codeInputs = document.querySelectorAll('.code-input');
        codeInputs.forEach(input => {
            input.classList.add('shake');
            setTimeout(() => {
                input.classList.remove('shake');
            }, 500);
        });
    }
    
    completeRegistration() {
        const pendingData = JSON.parse(sessionStorage.getItem('pending_registration'));
        
        if (!pendingData) {
            alert('حدث خطأ في البيانات. الرجاء المحاولة مرة أخرى');
            return;
        }
        
        // إنشاء معرف فريد للمستخدم
        const userId = 'USER_' + Date.now();
        
        const user = {
            id: userId,
            ...pendingData,
            password: this.hashPassword(pendingData.password), // تشفير كلمة المرور
            isVerified: true,
            status: 'active',
            lastLogin: new Date().toISOString()
        };
        
        // إضافة المستخدم الجديد
        this.users.push(user);
        
        // حفظ في localStorage
        localStorage.setItem('yabroud_users', JSON.stringify(this.users));
        localStorage.setItem('current_user', JSON.stringify(user));
        
        // إرسال إشعار الترحيب
        this.sendWelcomeNotification(user);
        
        // إرسال نقاط الإحالة إذا كان الكود صحيحاً
        if (pendingData.referralPoints > 0) {
            this.addReferralPoints(user, pendingData.referralPoints);
        }
        
        // إظهار رسالة النجاح
        this.showSuccessMessage(user);
        
        // تنظيف البيانات المؤقتة
        sessionStorage.removeItem('pending_registration');
        clearInterval(this.countdownInterval);
    }
    
    hashPassword(password) {
        // في الإنتاج الحقيقي، استخدم bcrypt أو طريقة تشفير أقوى
        // هذه مجرد محاكاة بسيطة
        return btoa(password + 'yabroud_salt');
    }
    
    sendWelcomeNotification(user) {
        // إضافة إشعار ترحيب
        const notifications = JSON.parse(localStorage.getItem('user_notifications')) || [];
        
        notifications.push({
            id: 'NOTIF_' + Date.now(),
            userId: user.id,
            title: 'مرحباً بك في يبرود أونلاين!',
            message: `شكراً لتسجيلك ${user.fullName}. تم إضافة ${user.points} نقطة إلى حسابك.`,
            type: 'welcome',
            read: false,
            createdAt: new Date().toISOString()
        });
        
        localStorage.setItem('user_notifications', JSON.stringify(notifications));
    }
    
    addReferralPoints(user, points) {
        // إضافة نقاط الإحالة
        const referrals = JSON.parse(localStorage.getItem('referrals')) || [];
        
        referrals.push({
            id: 'REF_' + Date.now(),
            referrerCode: user.referralCode,
            referredUser: user.id,
            points: points,
            claimed: false,
            createdAt: new Date().toISOString()
        });
        
        localStorage.setItem('referrals', JSON.stringify(referrals));
    }
    
    showSuccessMessage(user) {
        // إغلاق نموذج التحقق
        this.closeVerificationModal();
        
        // إظهار رسالة النجاح
        const successHTML = `
            <div class="success-message">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2>تم إنشاء حسابك بنجاح! 🎉</h2>
                <p>مرحباً بك <strong>${user.fullName}</strong> في يبرود أونلاين</p>
                <div class="success-details">
                    <p><i class="fas fa-gift"></i> حصلت على <strong>${user.points} نقطة</strong> هدية</p>
                    <p><i class="fas fa-store"></i> يمكنك الآن التسوق من <strong>${user.neighborhood}</strong></p>
                    <p><i class="fas fa-shopping-cart"></i> أول طلب لك يحصل على خصم 10%</p>
                </div>
                <div class="success-actions">
                    <button class="btn btn-primary" onclick="window.location.href='../index.html'">
                        <i class="fas fa-home"></i> الانتقال للرئيسية
                    </button>
                    <button class="btn btn-outline" onclick="window.location.href='complete-profile.html'">
                        <i class="fas fa-user-edit"></i> إكمال الملف الشخصي
                    </button>
                </div>
            </div>
        `;
        
        // استبدال نموذج التسجيل برسالة النجاح
        const authCard = document.querySelector('.auth-card');
        authCard.innerHTML = successHTML;
    }
    
    resendVerificationCode() {
        // توليد رمز جديد
        this.verificationCode = this.generateVerificationCode();
        
        // إعادة بدء العد التنازلي
        clearInterval(this.countdownInterval);
        this.startCountdown();
        
        // في الواقع، أعد إرسال SMS
        console.log('رمز التحقق الجديد:', this.verificationCode);
        
        // إشعار للمستخدم
        alert('تم إرسال رمز تحقق جديد إلى هاتفك');
    }
    
    closeVerificationModal() {
        document.getElementById('verificationModal').style.display = 'none';
        clearInterval(this.countdownInterval);
        
        // تنظيف حقول الرمز
        const codeInputs = document.querySelectorAll('.code-input');
        codeInputs.forEach(input => input.value = '');
    }
    
    checkAuthStatus() {
        if (this.currentUser) {
            // إذا كان المستخدم مسجلاً دخوله، توجيهه للرئيسية
            if (!window.location.pathname.includes('index.html')) {
                window.location.href = '../index.html';
            }
        }
    }
    
    // محاكاة إرسال SMS (لأغراض الاختبار فقط)
    sendSMS(phoneNumber, code) {
        // في الإنتاج الحقيقي، استخدم خدمة مثل Twilio أو Unifonic
        console.log(`تم إرسال SMS إلى ${phoneNumber}: رمز التحقق: ${code}`);
        
        // يمكنك تفعيل هذا عند وجود خدمة SMS حقيقية
        /*
        fetch('/api/send-sms', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                phone: phoneNumber,
                message: `رمز التحقق يبرود أونلاين: ${code}`
            })
        })
        .then(response => response.json())
        .then(data => console.log('SMS sent:', data))
        .catch(error => console.error('Error sending SMS:', error));
        */
    }
}

// تهيئة نظام المصادقة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    window.authSystem = new AuthSystem();
});

// في ملف جديد أو في نفس auth.js
function formatPhoneNumber(input) {
    // الحصول على القيمة بدون مسافات
    let value = input.value.replace(/\D/g, '');
    
    // إذا كانت البداية 963 (مفتاح الدولة) نزيله
    if (value.startsWith('963')) {
        value = value.substring(3);
    }
    
    // إذا كانت البداية 0 نزيله
    if (value.startsWith('0')) {
        value = value.substring(1);
    }
    
    // نأخذ أول 9 أرقام فقط
    value = value.substring(0, 9);
    
    // إضافة مسافات للقراءة الأسهل
    if (value.length > 0) {
        let formatted = '';
        for (let i = 0; i < value.length; i++) {
            if (i === 3 || i === 6) {
                formatted += ' ';
            }
            formatted += value[i];
        }
        input.value = formatted;
    } else {
        input.value = value;
    }
}

// جعل الإدخال أسهل للمستخدم
function setupPhoneInput() {
    const phoneInput = document.getElementById('phone');
    if (!phoneInput) return;
    
    // السماح فقط بالأرقام والمسافات
    phoneInput.addEventListener('keypress', function(e) {
        const char = String.fromCharCode(e.keyCode || e.which);
        if (!/[0-9\s]/.test(char)) {
            e.preventDefault();
            return false;
        }
    });
    
    // التحقق أثناء الكتابة
    phoneInput.addEventListener('input', function() {
        const errorElement = document.getElementById('phoneError');
        const value = this.value.replace(/\s/g, '');
        
        if (value.length === 0) {
            errorElement.textContent = '';
            return;
        }
        
        // التحقق من التنسيقات المقبولة
        const isValid = /^(09\d{8}|9\d{8}|\+9639\d{8}|009639\d{8})$/.test(value) ||
                       (value.length === 9 && /^9\d{8}$/.test(value));
        
        if (!isValid && value.length >= 3) {
            errorElement.textContent = 'تأكد من صحة رقم الهاتف';
            errorElement.style.display = 'block';
        } else {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    });
}

// نظام الإدخال على مراحل
class PhoneStepInput {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 2;
        this.phoneNumber = '';
        
        this.init();
    }
    
    init() {
        this.setupSteps();
        this.setupPhoneInput();
    }
    
    setupSteps() {
        // إخفاء جميع الخطوات ما عدا الأولى
        for (let i = 1; i <= this.totalSteps; i++) {
            const step = document.getElementById(`step${i}`);
            if (step) {
                step.style.display = i === 1 ? 'block' : 'none';
            }
        }
    }
    
    setupPhoneInput() {
        const phoneInput = document.getElementById('phoneNumber');
        if (!phoneInput) return;
        
        // السماح فقط بالأرقام
        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.substring(0, 9);
            
            // تنسيق مع مسافات
            if (value.length > 0) {
                let formatted = '';
                for (let i = 0; i < value.length; i++) {
                    if (i === 3 || i === 6) {
                        formatted += ' ';
                    }
                    formatted += value[i];
                }
                e.target.value = formatted;
                this.phoneNumber = value;
            } else {
                e.target.value = value;
                this.phoneNumber = '';
            }
        });
    }
    
    nextStep(step) {
        this.hideStep(this.currentStep);
        this.showStep(step);
        this.currentStep = step;
    }
    
    prevStep(step) {
        this.hideStep(this.currentStep);
        this.showStep(step);
        this.currentStep = step;
    }
    
    showStep(step) {
        const stepElement = document.getElementById(`step${step}`);
        if (stepElement) {
            stepElement.style.display = 'block';
            stepElement.classList.add('active');
        }
    }
    
    hideStep(step) {
        const stepElement = document.getElementById(`step${step}`);
        if (stepElement) {
            stepElement.style.display = 'none';
            stepElement.classList.remove('active');
        }
    }
    
    validateAndSavePhone() {
        if (this.phoneNumber.length !== 9 || !this.phoneNumber.startsWith('9')) {
            alert('الرجاء إدخال رقم هاتف سوري صحيح (9 أرقام تبدأ بـ 9)');
            return;
        }
        
        // حفظ الرقم في الحقل الرئيسي
        document.getElementById('phone').value = this.phoneNumber;
        
        // إخفاء نظام الخطوات وإظهار الحقل العادي
        document.querySelector('.phone-step-input').style.display = 'none';
        document.querySelector('.phone-input-container').style.display = 'flex';
        
        alert(`تم حفظ رقم الهاتف: 0${this.phoneNumber}`);
    }
}

// بدء النظام
let phoneStepInput;

document.addEventListener('DOMContentLoaded', () => {
    phoneStepInput = new PhoneStepInput();
});

// تفعيل عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', setupPhoneInput);

