// Driver Management System - JavaScript Implementation
class DriverManagementSystem {
    constructor() {
        this.drivers = [];
        this.tonPrice = 12;
        this.isDarkMode = false;
        this.language = 'ar';
        this.currentPage = 'dashboard';
        this.editingDriver = null;
        this.selectedDriverIds = new Set();
        
        // Initialize the application
        this.init();
    }

    init() {
        this.loadData();
        this.initializeIcons();
        this.setupEventListeners();
        // Restore page: prefer URL hash, then saved page
        const hash = (location.hash || '').replace('#', '').replace('/', '');
        const savedPage = localStorage.getItem('currentPage');
        const target = (hash === 'drivers' || hash === 'dashboard') ? hash :
                       (savedPage === 'drivers' || savedPage === 'dashboard') ? savedPage : 'dashboard';
        this.showPage(target);
        this.updateUI();
    }

    // Load data from localStorage
    loadData() {
        const savedDrivers = localStorage.getItem('driversData');
        const savedTonPrice = localStorage.getItem('tonPrice');
        const savedDarkMode = localStorage.getItem('darkMode');
        const savedLanguage = localStorage.getItem('language');

        if (savedDrivers) {
            try {
                this.drivers = JSON.parse(savedDrivers).map((d, index) => ({
                    ...d,
                    id: d.id || `driver-${index}-${Date.now()}`,
                    weight: parseFloat(d.weight) || 0,
                    total: parseFloat(d.total) || 0,
                    advance: parseFloat(d.advance) || 0,
                    net: parseFloat(d.net) || 0,
                    phone: d.phone || '',
                    carCode: d.carCode || '',
                    carNumber: d.carNumber || '',
                    paid: typeof d.paid === 'boolean' ? d.paid : false
                }));
            } catch (error) {
                console.error('Error parsing drivers data:', error);
                this.drivers = [];
            }
        }

        // Ignore saved value; fix ton price to 12 as requested
        this.tonPrice = 12;

        if (savedDarkMode === 'true') {
            this.isDarkMode = true;
            document.documentElement.classList.add('dark');
        }

        if (savedLanguage) {
            this.language = savedLanguage;
            document.documentElement.dir = this.language === 'ar' ? 'rtl' : 'ltr';
        }
    }

    // Save data to localStorage
    saveData() {
        localStorage.setItem('driversData', JSON.stringify(this.drivers));
        localStorage.setItem('tonPrice', this.tonPrice.toString());
        localStorage.setItem('darkMode', this.isDarkMode.toString());
        localStorage.setItem('language', this.language);
    }

    // Initialize Lucide icons
    initializeIcons() {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Navigation
        document.getElementById('openDriversSystem').addEventListener('click', () => {
            this.showPage('drivers');
        });

        document.getElementById('backToDashboard').addEventListener('click', () => {
            this.showPage('dashboard');
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Language toggle removed from UI; guard in case element exists
        const langBtn = document.getElementById('languageToggle');
        if (langBtn) {
            langBtn.addEventListener('click', () => {
                this.toggleLanguage();
            });
        }

        // Ton price is fixed. No listeners needed.

        // Persist on page unload just in case
        window.addEventListener('beforeunload', () => {
            this.saveData();
        });

        // Navigate when hash changes (deep-link support and refresh persistence)
        window.addEventListener('hashchange', () => {
            const hash = (location.hash || '').replace('#', '').replace('/', '');
            if (hash === 'drivers' || hash === 'dashboard') {
                this.showPage(hash);
            }
        });

        // Add driver modal
        document.getElementById('addDriverBtn').addEventListener('click', () => {
            this.showModal('addDriverModal');
        });

        document.getElementById('closeAddModal').addEventListener('click', () => {
            this.hideModal('addDriverModal');
        });

        document.getElementById('cancelAdd').addEventListener('click', () => {
            this.hideModal('addDriverModal');
        });

        // Edit driver modal
        document.getElementById('closeEditModal').addEventListener('click', () => {
            this.hideModal('editDriverModal');
        });

        document.getElementById('cancelEdit').addEventListener('click', () => {
            this.hideModal('editDriverModal');
        });

        // Forms
        document.getElementById('addDriverForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddDriver();
        });

        document.getElementById('editDriverForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEditDriver();
        });

        // Export removed from UI; keep function but no binding

        // Company report
        const openCR = document.getElementById('openCompanyReport');
        if (openCR) openCR.addEventListener('click', () => this.openCompanyReportModal());
        const closeCR = document.getElementById('closeCompanyReport');
        if (closeCR) closeCR.addEventListener('click', () => this.closeCompanyReportModal());
        const cancelCR = document.getElementById('cancelCompanyReport');
        if (cancelCR) cancelCR.addEventListener('click', () => this.closeCompanyReportModal());
        const printCR = document.getElementById('printCompanyReport');
        if (printCR) printCR.addEventListener('click', () => this.printCompanyReport());
        ['crName','crCarNumber','crWeight'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', () => this.renderCompanyReportList());
        });

        // Send today's email
        const emailBtn = document.getElementById('sendTodayEmail');
        if (emailBtn) {
            emailBtn.addEventListener('click', () => this.sendTodayEmailReport());
        }

        // Filters
        document.getElementById('nameFilter').addEventListener('input', () => {
            this.filterDrivers();
        });
        const carNumberFilter = document.getElementById('carNumberFilter');
        if (carNumberFilter) carNumberFilter.addEventListener('input', () => this.filterDrivers());

        document.getElementById('weightFilter').addEventListener('input', () => {
            this.filterDrivers();
        });

        // advance filter removed
        const dateFilter = document.getElementById('dateFilter');
        if (dateFilter) {
            dateFilter.addEventListener('change', () => this.filterDrivers());
        }
        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) statusFilter.addEventListener('change', () => this.filterDrivers());

        // Bulk actions
        const bulkDelete = document.getElementById('bulkDelete');
        if (bulkDelete) bulkDelete.addEventListener('click', (e) => { e.preventDefault(); this.openDeleteConfirmModal(); });
        const closeDeleteConfirm = document.getElementById('closeDeleteConfirm');
        if (closeDeleteConfirm) closeDeleteConfirm.addEventListener('click', () => this.closeDeleteConfirmModal());
        const cancelBulkDelete = document.getElementById('cancelBulkDelete');
        if (cancelBulkDelete) cancelBulkDelete.addEventListener('click', () => this.closeDeleteConfirmModal());
        const confirmBulkDelete = document.getElementById('confirmBulkDelete');
        if (confirmBulkDelete) confirmBulkDelete.addEventListener('click', () => { this.closeDeleteConfirmModal(); this.bulkDeleteSelected(); });
        const bulkPreview = document.getElementById('bulkPreview');
        if (bulkPreview) bulkPreview.addEventListener('click', (e) => { e.preventDefault(); this.openSelectedInfoModal(); });
        const closeSelInfo = document.getElementById('closeSelectedInfo');
        if (closeSelInfo) closeSelInfo.addEventListener('click', () => this.closeSelectedInfoModal());
        const cancelSelInfo = document.getElementById('cancelSelectedInfo');
        if (cancelSelInfo) cancelSelInfo.addEventListener('click', () => this.closeSelectedInfoModal());
        const bulkPrint = document.getElementById('bulkPrint');
        if (bulkPrint) bulkPrint.addEventListener('click', (e) => { e.preventDefault(); this.printSelectedDrivers(); });

        // Modal close on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal.id);
                }
            });
        });
    }

    // Show page
    showPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(page + 'Page').classList.add('active');
        this.currentPage = page;
        localStorage.setItem('currentPage', page);
        // Sync URL hash for persistence across refresh
        if (location.hash !== '#' + page) {
            location.hash = page;
        }
        
        if (page === 'drivers') {
            this.renderDriversTable();
        } else if (page === 'dashboard') {
            this.renderDashboard();
        }
        // ensure controls reflect current state after switching pages
        this.updateUI();
    }

    // Toggle theme
    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        document.documentElement.classList.toggle('dark');
        this.saveData();
        this.updateThemeIcon();
    }

    // Update theme icon
    updateThemeIcon() {
        const themeIcon = document.querySelector('#themeToggle i');
        if (this.isDarkMode) {
            themeIcon.setAttribute('data-lucide', 'sun');
        } else {
            themeIcon.setAttribute('data-lucide', 'moon');
        }
        this.initializeIcons();
    }

    // Toggle language
    toggleLanguage() {
        this.language = this.language === 'ar' ? 'en' : 'ar';
        document.documentElement.dir = this.language === 'ar' ? 'rtl' : 'ltr';
        this.saveData();
        this.updateLanguageUI();
    }

    // Update language UI
    updateLanguageUI() {
        const languageSpan = document.querySelector('#languageToggle span');
        languageSpan.textContent = this.language === 'ar' ? 'EN' : 'AR';
    }

    // Update ton price
    updateTonPrice(newPrice) {
        if (newPrice <= 0) return;
        
        this.tonPrice = newPrice;
        this.saveData();
        const tonInput = document.getElementById('tonPrice');
        if (tonInput) tonInput.value = this.tonPrice;
        const tonBadgeEl = document.getElementById('tonPriceDisplay');
        if (tonBadgeEl) tonBadgeEl.textContent = this.tonPrice;
        
        // Recalculate all drivers
        this.drivers = this.drivers.map(driver => {
            const { total, net } = this.calculateDriverFinancials(driver.weight, driver.advance);
            return { ...driver, total, net };
        });
        
        this.saveData();
        this.renderDriversTable();
        this.showToast('تم تحديث سعر الطن بنجاح', 'success');
    }

    // Calculate driver financials
    calculateDriverFinancials(weight, advance) {
        const total = weight * this.tonPrice;
        const net = total - advance;
        return { total, net };
    }

    // Get current time string
    getCurrentTimeString() {
        const now = new Date();
        const pad = (n) => n.toString().padStart(2, '0');
        const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
        const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
        return `${date} ${time}`;
    }

    // Show modal
    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Hide modal
    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        document.body.style.overflow = 'auto';
        this.clearFormErrors();
    }

    // Clear form errors
    clearFormErrors() {
        document.querySelectorAll('.error-message').forEach(error => {
            error.classList.remove('show');
        });
    }

    // Handle add driver
    handleAddDriver() {
        const name = document.getElementById('driverName').value.trim();
        const phone = document.getElementById('driverPhone').value.trim();
        const carCode = document.getElementById('carCode').value.trim();
        const carNumber = document.getElementById('carNumber').value.trim();
        const weight = parseFloat(document.getElementById('weight').value);
        const advance = parseFloat(document.getElementById('advance').value) || 0;

        if (!name || isNaN(weight) || weight <= 0) {
            this.showFormError('addError', 'يرجى إدخال جميع البيانات المطلوبة بشكل صحيح');
            return;
        }

        if (advance < 0) {
            this.showFormError('addError', 'لا يمكن أن تكون السلفة أقل من صفر');
            return;
        }

        const { total, net } = this.calculateDriverFinancials(weight, advance);
        
        const newDriver = {
            id: `driver-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            time: this.getCurrentTimeString(),
            name,
            phone,
            carCode,
            carNumber,
            weight,
            total,
            advance,
            net,
            paid: false
        };

        this.drivers.unshift(newDriver);
        this.saveData();
        this.renderDriversTable();
        this.hideModal('addDriverModal');
        this.clearAddForm();
        this.showToast(`تم إضافة السائق ${name} بنجاح`, 'success');
    }

    // Handle edit driver
    handleEditDriver() {
        if (!this.editingDriver) return;

        const name = document.getElementById('editDriverName').value.trim();
        const phone = document.getElementById('editDriverPhone').value.trim();
        const carCode = document.getElementById('editCarCode').value.trim();
        const carNumber = document.getElementById('editCarNumber').value.trim();
        const weight = parseFloat(document.getElementById('editWeight').value);
        const advance = parseFloat(document.getElementById('editAdvance').value) || 0;

        if (!name || isNaN(weight) || weight <= 0) {
            this.showFormError('editError', 'يرجى إدخال جميع البيانات المطلوبة بشكل صحيح');
            return;
        }

        if (advance < 0) {
            this.showFormError('editError', 'لا يمكن أن تكون السلفة أقل من صفر');
            return;
        }

        const { total, net } = this.calculateDriverFinancials(weight, advance);
        
        this.drivers = this.drivers.map(driver =>
            driver.id === this.editingDriver.id
                ? { ...driver, name, phone, carCode, carNumber, weight, total, advance, net }
                : driver
        );
        
        this.saveData();
        this.renderDriversTable();
        this.hideModal('editDriverModal');
        this.editingDriver = null;
        this.showToast(`تم تحديث بيانات السائق ${name} بنجاح`, 'success');
    }

    // Show form error
    showFormError(errorId, message) {
        const errorElement = document.getElementById(errorId);
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    // Clear add form
    clearAddForm() {
        document.getElementById('addDriverForm').reset();
        document.getElementById('advance').value = '0';
    }

    // Edit driver
    editDriver(driver) {
        this.editingDriver = driver;
        document.getElementById('editDriverId').value = driver.id;
        document.getElementById('editDriverName').value = driver.name;
        document.getElementById('editDriverPhone').value = driver.phone || '';
        document.getElementById('editCarCode').value = driver.carCode || '';
        document.getElementById('editCarNumber').value = driver.carNumber || '';
        document.getElementById('editWeight').value = driver.weight;
        document.getElementById('editAdvance').value = driver.advance;
        this.showModal('editDriverModal');
    }

    // Delete driver
    deleteDriver(id) {
        const driver = this.drivers.find(d => d.id === id);
        this.drivers = this.drivers.filter(driver => driver.id !== id);
        this.saveData();
        this.renderDriversTable();
        
        if (driver) {
            this.showToast(`تم حذف السائق ${driver.name} بنجاح`, 'success');
        }
    }

    // Filter drivers
    filterDrivers() {
        const nameFilter = document.getElementById('nameFilter').value.toLowerCase();
        const weightFilterRaw = document.getElementById('weightFilter').value;
        const advanceFilterRaw = '';
        const dateFilterRaw = document.getElementById('dateFilter') ? document.getElementById('dateFilter').value : '';
        const statusFilterRaw = document.getElementById('statusFilter') ? document.getElementById('statusFilter').value : 'all';
        const carNumberFilterRaw = document.getElementById('carNumberFilter') ? document.getElementById('carNumberFilter').value.trim() : '';

        let filtered = this.drivers.slice();

        if (nameFilter) {
            filtered = filtered.filter(driver => 
                driver.name.toLowerCase().includes(nameFilter)
            );
        }

        // Exact match for weight if a value is provided
        if (weightFilterRaw !== '') {
            const weightFilter = parseFloat(weightFilterRaw);
            if (!isNaN(weightFilter)) {
                filtered = filtered.filter(driver => Math.abs(driver.weight - weightFilter) < 1e-9);
            }
        }

        // advance filter removed

        // Car number contains if provided
        if (carNumberFilterRaw) {
            filtered = filtered.filter(driver => (driver.carNumber || '').toLowerCase().includes(carNumberFilterRaw.toLowerCase()));
        }

        // Exact match for date if provided (compare YYYY-MM-DD with time prefix)
        if (dateFilterRaw) {
            filtered = filtered.filter(driver => driver.time.startsWith(dateFilterRaw));
        }

        // Status filter
        if (statusFilterRaw === 'paid') {
            filtered = filtered.filter(driver => driver.paid === true);
        } else if (statusFilterRaw === 'unpaid') {
            filtered = filtered.filter(driver => driver.paid === false);
        }

        this.renderDriversTable(filtered);
    }

    // Render drivers table
    renderDriversTable(drivers = null) {
        const driversToRender = drivers || this.drivers;
        const tbody = document.getElementById('driversTableBody');
        
        if (driversToRender.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="12" class="text-center" style="padding: 2rem; color: var(--muted-foreground);">
                        لا توجد بيانات تطابق معايير البحث
                    </td>
                </tr>
            `;
        } else {
            tbody.innerHTML = driversToRender.map(driver => `
                <tr class="${driver.paid ? 'row-paid' : 'row-unpaid'}" data-id="${driver.id}">
                    <td class="text-center">
                        <input type="checkbox" class="select-driver" ${this.selectedDriverIds.has(driver.id) ? 'checked' : ''} />
                    </td>
                    <td class="text-center col-strong" style="font-family: monospace; font-size: 0.875rem;">
                        ${driver.time}
                    </td>
                    <td class="text-center col-strong">${driver.name}</td>
                    <td class="text-center col-strong">${driver.phone || '-'}</td>
                    <td class="text-center col-strong">${driver.carCode || '-'}</td>
                    <td class="text-center col-strong">${driver.carNumber || '-'}</td>
                    <td class="text-center">
                        <span class="font-bold text-secondary">${driver.weight} طن</span>
                    </td>
                    <td class="text-center">
                        <span class="font-bold text-fare">${driver.total.toLocaleString()} دينار</span>
                    </td>
                    <td class="text-center">
                        <span class="font-bold text-warning">${driver.advance.toLocaleString()} دينار</span>
                    </td>
                    <td class="text-center">
                        <span class="font-bold text-success">${driver.net.toLocaleString()} دينار</span>
                    </td>
                    <td class="text-center">
                        <div class="action-buttons">
                            <button class="action-btn icon-btn btn-paid ${driver.paid ? 'bg-danger text-white' : ''}" title="مدفوع">
                                <i data-lucide="circle-dollar-sign"></i>
                            </button>
                            <button class="action-btn icon-btn btn-unpaid ${!driver.paid ? 'bg-success text-white' : ''}" title="غير مدفوع">
                                <i data-lucide="x-circle"></i>
                            </button>
                        </div>
                    </td>
                    <td class="text-center">
                        <div class="action-buttons">
                            <button class="action-btn btn-edit" title="تعديل">
                                <i data-lucide="edit-2"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
        }

        // Bind row action events (delegated per row)
        tbody.querySelectorAll('tr[data-id]').forEach(row => {
            const id = row.getAttribute('data-id');
            const paidBtn = row.querySelector('.btn-paid');
            const unpaidBtn = row.querySelector('.btn-unpaid');
            const editBtn = row.querySelector('.btn-edit');
            const delBtn = row.querySelector('.btn-delete');
            const selectCb = row.querySelector('.select-driver');
            if (paidBtn) paidBtn.addEventListener('click', () => this.setPaidStatus(id, true));
            if (unpaidBtn) unpaidBtn.addEventListener('click', () => this.setPaidStatus(id, false));
            if (editBtn) editBtn.addEventListener('click', () => this.handleEditClick(id));
            if (delBtn) delBtn.addEventListener('click', () => this.deleteDriver(id));
            if (selectCb) selectCb.addEventListener('change', (e) => this.toggleSelectDriver(id, e.target.checked));
        });

        // Update totals
        this.updateTotals(driversToRender);
        
        // Reinitialize icons
        this.initializeIcons();
    }

    handleEditClick(id) {
        const driver = this.drivers.find(d => d.id === id);
        if (driver) this.editDriver(driver);
    }

    // Update totals
    updateTotals(drivers) {
        const totals = drivers.reduce((acc, driver) => ({
            weight: acc.weight + driver.weight,
            total: acc.total + driver.total,
            advance: acc.advance + driver.advance,
            net: acc.net + driver.net
        }), { weight: 0, total: 0, advance: 0, net: 0 });

        document.getElementById('totalWeightSum').textContent = `${totals.weight.toFixed(2)} طن`;
        document.getElementById('totalAmountSum').textContent = `${totals.total.toLocaleString()} دينار`;
        document.getElementById('totalAdvanceSum').textContent = `${totals.advance.toLocaleString()} دينار`;
        document.getElementById('totalNetSum').textContent = `${totals.net.toLocaleString()} دينار`;
    }

    // Render dashboard
    renderDashboard() {
        this.updateDashboardStats();
        this.renderCharts();
        this.renderRecentDrivers();
    }

    // Update dashboard stats from current drivers
    updateDashboardStats() {
        const totalDrivers = this.drivers.length;
        const totals = this.drivers.reduce((acc, d) => {
            acc.weight += d.weight || 0;
            acc.total += d.total || 0;
            acc.advance += d.advance || 0;
            acc.net += d.net || 0;
            return acc;
        }, { weight: 0, total: 0, advance: 0, net: 0 });

        const elDrivers = document.getElementById('totalDrivers');
        const elWeight = document.getElementById('totalWeight');
        const elRevenue = document.getElementById('totalRevenue');
        const elAdvances = document.getElementById('totalAdvances');
        const elNet = document.getElementById('netTotal');
        if (elDrivers) elDrivers.textContent = totalDrivers.toLocaleString();
        if (elWeight) elWeight.textContent = `${totals.weight.toFixed(2)} طن`;
        if (elRevenue) elRevenue.textContent = `${totals.total.toLocaleString()} دينار`;
        if (elAdvances) elAdvances.textContent = `${totals.advance.toLocaleString()} دينار`;
        if (elNet) elNet.textContent = `${totals.net.toLocaleString()} دينار`;

        // Compute real month-over-month percentages and update stat-change texts
        const monthKey = (t) => String(t || '').slice(0, 7); // YYYY-MM
        const maps = {
            count: new Map(),
            weight: new Map(),
            revenue: new Map(),
            advances: new Map(),
            net: new Map(),
        };
        this.drivers.forEach(d => {
            const k = monthKey(d.time);
            if (!k) return;
            maps.count.set(k, (maps.count.get(k) || 0) + 1);
            maps.weight.set(k, (maps.weight.get(k) || 0) + (Number(d.weight) || 0));
            maps.revenue.set(k, (maps.revenue.get(k) || 0) + (Number(d.total) || 0));
            maps.advances.set(k, (maps.advances.get(k) || 0) + (Number(d.advance) || 0));
            maps.net.set(k, (maps.net.get(k) || 0) + (Number(d.net) || 0));
        });
        const monthKeys = Array.from(new Set([
            ...maps.count.keys(),
            ...maps.weight.keys(),
            ...maps.revenue.keys(),
            ...maps.advances.keys(),
            ...maps.net.keys(),
        ])).sort();
        const currK = monthKeys[monthKeys.length - 1] || '';
        const prevK = monthKeys[monthKeys.length - 2] || '';
        const pct = (curr, prev) => {
            const c = Number(curr) || 0; const p = Number(prev) || 0;
            if (p <= 0 || c <= 0) return 0;
            const v = Math.round(((c - p) / p) * 100);
            return isFinite(v) ? v : 0;
        };
        const momDrivers = pct(maps.count.get(currK) || 0, maps.count.get(prevK) || 0);
        const momWeight = pct(maps.weight.get(currK) || 0, maps.weight.get(prevK) || 0);
        const momRevenue = pct(maps.revenue.get(currK) || 0, maps.revenue.get(prevK) || 0);
        const momAdvances = pct(maps.advances.get(currK) || 0, maps.advances.get(prevK) || 0);
        const momNet = pct(maps.net.get(currK) || 0, maps.net.get(prevK) || 0);

        const changes = [momDrivers, momWeight, momRevenue, momAdvances, momNet];
        const changeEls = document.querySelectorAll('.stats-grid .stat-card .stat-change');
        changes.forEach((val, idx) => {
            if (changeEls[idx]) {
                const sign = val >= 0 ? '+' : '';
                changeEls[idx].textContent = `${sign}${val}% من الشهر الماضي`;
            }
        });
    }

    // Render charts
    renderCharts() {
        // Aggregate monthly data from actual drivers by YYYY-MM
        const monthMap = new Map(); // key: YYYY-MM, value: { weight, revenue }
        const arMonths = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
        this.drivers.forEach(d => {
            const key = (String(d.time || '')).slice(0, 7);
            if (!key) return;
            const curr = monthMap.get(key) || { weight: 0, revenue: 0 };
            curr.weight += Number(d.weight) || 0;
            curr.revenue += Number(d.total) || 0;
            monthMap.set(key, curr);
        });
        const keys = Array.from(monthMap.keys()).sort();
        const monthlyData = keys.map(k => ({
            month: arMonths[(Number(k.slice(5,7)) || 1) - 1],
            weight: monthMap.get(k).weight,
            revenue: monthMap.get(k).revenue,
        }));

        // Revenue Chart
        const revenueCtx = document.getElementById('revenueChart');
        if (revenueCtx) {
            new Chart(revenueCtx, {
                type: 'line',
                data: {
                    labels: monthlyData.map(item => item.month),
                    datasets: [{
                        label: 'الإيرادات الشهرية',
                        data: monthlyData.map(item => item.revenue),
                        borderColor: 'hsl(217, 91%, 60%)',
                        backgroundColor: 'hsla(217, 91%, 60%, 0.1)',
                        tension: 0.4,
                        fill: true,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: 'hsl(220, 14%, 96%)' },
                        },
                        x: {
                            grid: { color: 'hsl(220, 14%, 96%)' },
                        }
                    }
                }
            });
        }

        // Weight Chart
        const weightCtx = document.getElementById('weightChart');
        if (weightCtx) {
            new Chart(weightCtx, {
                type: 'bar',
                data: {
                    labels: monthlyData.map(item => item.month),
                    datasets: [{
                        label: 'الوزن (طن)',
                        data: monthlyData.map(item => item.weight),
                        backgroundColor: 'hsla(142, 71%, 45%, 0.8)',
                        borderColor: 'hsl(142, 71%, 45%)',
                        borderWidth: 2,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: 'hsl(220, 14%, 96%)' },
                        },
                        x: {
                            grid: { color: 'hsl(220, 14%, 96%)' },
                        }
                    }
                }
            });
        }

        // Distribution Chart - Paid vs Unpaid (real data)
        const distributionCtx = document.getElementById('distributionChart');
        if (distributionCtx) {
            const paidCount = this.drivers.reduce((s, d) => s + (d.paid ? 1 : 0), 0);
            const unpaidCount = Math.max(0, this.drivers.length - paidCount);
            const total = paidCount + unpaidCount;
            const paidPct = total ? Math.round((paidCount / total) * 100) : 0;
            const unpaidPct = total ? Math.round((unpaidCount / total) * 100) : 0;

            new Chart(distributionCtx, {
                type: 'doughnut',
                data: {
                    labels: [`مدفوع (${paidPct}%)`, `غير مدفوع (${unpaidPct}%)`],
                    datasets: [{
                        data: [paidPct, unpaidPct],
                        backgroundColor: [
                            'hsl(142, 71%, 45%)', // paid
                            'hsl(0, 84%, 60%)',   // unpaid
                        ],
                        borderWidth: 0,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 20,
                                usePointStyle: true,
                            }
                        }
                    }
                }
            });
        }
    }

    // Render recent drivers
    renderRecentDrivers() {
        const drivers = this.drivers.slice().sort((a, b) => String(b.time||'').localeCompare(String(a.time||''))).slice(0, 5);
        const container = document.getElementById('recentDrivers');
        if (container) {
            container.innerHTML = drivers.map(driver => `
                <div class="recent-item">
                    <div class="recent-item-info">
                        <div class="recent-avatar">${String(driver.name||'').charAt(0)}</div>
                        <div class="recent-details">
                            <h4>${driver.name}</h4>
                            <p>${String(driver.time||'').slice(0,10)}</p>
                        </div>
                    </div>
                    <div class="recent-stats">
                        <div class="weight">${(Number(driver.weight)||0)} طن</div>
                        <div class="revenue">${(Number(driver.total)||0).toLocaleString()} دينار</div>
                    </div>
                </div>
            `).join('');
        }
    }

    // Export data
    exportData() {
        const headers = ['الوقت', 'اسم السائق', 'رقم الهاتف', 'رمز السيارة', 'رقم السيارة', 'الوزن (طن)', 'الأجرة', 'السلفة', 'الصافي', 'الحالة'];
        const data = this.drivers.map(driver => [
            driver.time,
            driver.name,
            driver.phone || '',
            driver.carCode || '',
            driver.carNumber || '',
            driver.weight.toString(),
            driver.total.toString(),
            driver.advance.toString(),
            driver.net.toString(),
            driver.paid ? 'مدفوع' : 'غير مدفوع'
        ]);

        const now = new Date();
        const today = now.toISOString().split('T')[0];

        let csvContent = `\uFEFF`; // BOM for UTF-8
        csvContent += `"تاريخ التصدير: ${today}"\n\n`;
        csvContent += '================ جدول السائقين ================\n';
        csvContent += headers.join(',') + '\n';
        
        data.forEach(row => {
            csvContent += row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',') + '\n';
        });

        const totals = this.drivers.reduce((acc, driver) => ({
            weight: acc.weight + driver.weight,
            total: acc.total + driver.total,
            advance: acc.advance + driver.advance,
            net: acc.net + driver.net
        }), { weight: 0, total: 0, advance: 0, net: 0 });

        csvContent += '\n================ ملخص المجاميع ================\n';
        csvContent += 'مجموع الوزن (طن),مجموع الأجرة,مجموع السلف,مجموع الصافي\n';
        csvContent += `"${totals.weight.toFixed(2)}","${totals.total.toFixed(2)}","${totals.advance.toFixed(2)}","${totals.net.toFixed(2)}"\n`;

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `drivers_data_${today}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('تم تصدير البيانات بنجاح', 'success');
    }

    // Show toast notification
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                    type === 'error' ? 'x-circle' : 
                    type === 'warning' ? 'alert-triangle' : 'info';
        
        toast.innerHTML = `
            <i data-lucide="${icon}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Initialize icon
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // Update UI based on current state
    updateUI() {
        this.updateThemeIcon();
        this.updateLanguageUI();
        const tonPriceEl = document.querySelector('.control-card .price-input-group input[disabled]');
        if (tonPriceEl) tonPriceEl.value = this.tonPrice;
    }

    // Selection toggle
    toggleSelectDriver(id, checked) {
        if (checked) {
            this.selectedDriverIds.add(id);
        } else {
            this.selectedDriverIds.delete(id);
        }
    }

    // Set paid status and persist
    setPaidStatus(id, isPaid) {
        this.drivers = this.drivers.map(d => d.id === id ? { ...d, paid: isPaid } : d);
        this.saveData();
        this.renderDriversTable();
    }

    // Bulk delete
    openDeleteConfirmModal() {
        if (this.selectedDriverIds.size === 0) {
            this.showToast('لا يوجد سائقون محددون', 'warning');
            return;
        }
        const modal = document.getElementById('deleteConfirmModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            this.initializeIcons();
        }
    }

    closeDeleteConfirmModal() {
        const modal = document.getElementById('deleteConfirmModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    bulkDeleteSelected() {
        this.drivers = this.drivers.filter(d => !this.selectedDriverIds.has(d.id));
        this.selectedDriverIds.clear();
        this.saveData();
        this.renderDriversTable();
        this.showToast('تم حذف السائقين المحددين', 'success');
    }

    // Selected info modal
    openSelectedInfoModal() {
        const selected = this.drivers.filter(d => this.selectedDriverIds.has(d.id));
        if (selected.length === 0) {
            this.showToast('لا يوجد سائقون محددون', 'warning');
            return;
        }
        const tbody = document.getElementById('selectedInfoTbody');
        tbody.innerHTML = selected.map(d => `
            <tr>
                <td class="text-center">${d.name}</td>
                <td class="text-center">${d.phone || '-'}</td>
                <td class="text-center">${d.carCode || '-'}</td>
                <td class="text-center">${d.carNumber || '-'}</td>
                <td class="text-center">${d.weight}</td>
                <td class="text-center">${d.total.toLocaleString()} دينار</td>
                <td class="text-center">${d.advance.toLocaleString()} دينار</td>
                <td class="text-center">${d.net.toLocaleString()} دينار</td>
                <td class="text-center">${d.paid ? 'مدفوع' : 'غير مدفوع'}</td>
            </tr>
        `).join('');
        document.getElementById('selectedInfoModal').classList.add('active');
        document.body.style.overflow = 'hidden';
        this.initializeIcons();
    }

    closeSelectedInfoModal() {
        document.getElementById('selectedInfoModal').classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    // Print selected drivers (reuse company print without company name)
    printSelectedDrivers() {
        const selected = this.drivers.filter(d => this.selectedDriverIds.has(d.id));
        if (selected.length === 0) {
            this.showToast('لا يوجد سائقون محددون', 'warning');
            return;
        }
        const win = window.open('', '_blank');
        const today = new Date().toISOString().split('T')[0];
        win.document.write(`<!DOCTYPE html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"UTF-8\"><title>تقرير السائقين المحددين</title>
        <style>body{font-family:Cairo,Arial,sans-serif;padding:20px} h1,h2{margin:0 0 10px} table{width:100%;border-collapse:collapse;margin-top:15px} th,td{border:1px solid #ddd;padding:8px;text-align:center} th{background:#f3f4f6}</style>
        </head><body>`);
        win.document.write(`<h1>تقرير السائقين المحددين</h1>`);
        win.document.write(`<h2>تاريخ: ${today}</h2>`);
        win.document.write('<table><thead><tr><th>اسم السائق</th><th>رقم الهاتف</th><th>رمز السيارة</th><th>رقم السيارة</th><th>الوزن (طن)</th></tr></thead><tbody>');
        selected.forEach(d => {
            win.document.write(`<tr><td>${d.name}</td><td>${d.phone || '-'}</td><td>${d.carCode || '-'}</td><td>${d.carNumber || '-'}</td><td>${d.weight}</td></tr>`);
        });
        win.document.write('</tbody></table></body></html>');
        win.document.close();
        win.focus();
        win.print();
    }

    // Company report modal operations
    openCompanyReportModal() {
        this.renderCompanyReportList();
        document.getElementById('companyReportModal').classList.add('active');
        document.body.style.overflow = 'hidden';
        this.initializeIcons();
    }

    closeCompanyReportModal() {
        document.getElementById('companyReportModal').classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    renderCompanyReportList() {
        const name = (document.getElementById('crName')?.value || '').toLowerCase();
        const carNumber = (document.getElementById('crCarNumber')?.value || '').toLowerCase();
        const weightRaw = (document.getElementById('crWeight')?.value || '').trim();
        const tbody = document.getElementById('companyReportTbody');
        const toler = 1e-9;
        let list = this.drivers.slice();
        if (name) list = list.filter(d => (d.name || '').toLowerCase().includes(name));
        if (carNumber) list = list.filter(d => (d.carNumber || '').toLowerCase().includes(carNumber));
        if (weightRaw !== '') {
            const w = parseFloat(weightRaw);
            if (!isNaN(w)) list = list.filter(d => Math.abs(d.weight - w) < toler);
        }
        tbody.innerHTML = list.map(d => `
            <tr>
                <td class="text-center"><input type="checkbox" ${this.selectedDriverIds.has(d.id) ? 'checked' : ''} data-id="${d.id}" /></td>
                <td class="text-center" style="font-family: monospace; font-size: 0.875rem;">${d.time}</td>
                <td class="text-center">${d.name}</td>
                <td class="text-center">${d.phone || '-'}</td>
                <td class="text-center">${d.carCode || '-'}</td>
                <td class="text-center">${d.carNumber || '-'}</td>
                <td class="text-center">${d.weight}</td>
            </tr>
        `).join('');
        // bind checkboxes
        tbody.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const id = cb.getAttribute('data-id');
                this.toggleSelectDriver(id, e.target.checked);
                this.updateCompanySelectedChips();
            });
        });
    }

    updateCompanySelectedChips() {
        const wrap = document.getElementById('crSelectedNames');
        if (!wrap) return;
        const selected = this.drivers.filter(d => this.selectedDriverIds.has(d.id));
        wrap.innerHTML = selected.map(d => `<span class="chip">${d.name}</span>`).join('');
    }

    printCompanyReport() {
        const companyName = (document.getElementById('companyNameModal')?.value || '').trim();
        const selected = this.drivers.filter(d => this.selectedDriverIds.has(d.id));
        if (selected.length === 0) {
            this.showToast('يرجى اختيار سائقين للتقرير', 'warning');
            return;
        }
        const win = window.open('', '_blank');
        const today = new Date().toISOString().split('T')[0];
        win.document.write(`<!DOCTYPE html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"UTF-8\"><title>تقرير شركة</title>
        <style>body{font-family:Cairo,Arial,sans-serif;padding:20px} h1,h2{margin:0 0 10px} table{width:100%;border-collapse:collapse;margin-top:15px} th,td{border:1px solid #ddd;padding:8px;text-align:center} th{background:#f3f4f6}</style>
        </head><body>`);
        win.document.write(`<h1>تقرير شركة${companyName ? ' - ' + companyName : ''}</h1>`);
        win.document.write(`<h2>تاريخ: ${today}</h2>`);
        win.document.write('<table><thead><tr><th>اسم السائق</th><th>رقم الهاتف</th><th>رمز السيارة</th><th>رقم السيارة</th><th>الوزن (طن)</th></tr></thead><tbody>');
        selected.forEach(d => {
            win.document.write(`<tr><td>${d.name}</td><td>${d.phone || '-'}</td><td>${d.carCode || '-'}</td><td>${d.carNumber || '-'}</td><td>${d.weight}</td></tr>`);
        });
        win.document.write('</tbody></table></body></html>');
        win.document.close();
        win.focus();
        win.print();
    }

    // Send today's report via email (mailto with CSV in body)
    sendTodayEmailReport() {
        const today = new Date().toISOString().split('T')[0];
        const todayDrivers = this.drivers.filter(d => d.time.startsWith(today));
        const lines = [
            `تقرير اليوم: ${today}`,
            '',
            'الوقت,اسم السائق,الهاتف,رمز السيارة,رقم السيارة,الوزن,الأجرة,السلفة,الصافي,الحالة'
        ];
        todayDrivers.forEach(d => {
            lines.push([
                d.time,
                d.name,
                d.phone || '',
                d.carCode || '',
                d.carNumber || '',
                d.weight,
                d.total,
                d.advance,
                d.net,
                d.paid ? 'مدفوع' : 'غير مدفوع'
            ].join(','));
        });
        const body = encodeURIComponent(lines.join('\n'));
        const subject = encodeURIComponent(`تقرير اليوم ${today}`);
        window.location.href = `mailto:hamzanael@hotmail.com?subject=${subject}&body=${body}`;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new DriverManagementSystem();
});
