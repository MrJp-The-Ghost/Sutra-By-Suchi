// =========================================================================
// SUTRA PREMIUM BOUTIQUE BILLING & ORDER MANAGEMENT SUITE
// A unified, self-contained client-side script for local offline execution.
// =========================================================================

// =========================================================================
// 1. DATA STORAGE LAYER (Local Database & Defaults)
// =========================================================================

const STORE_KEYS = {
    INVOICES: 'sutra_invoices',
    CUSTOMERS: 'sutra_customers',
    CATALOG: 'sutra_catalog',
    SETTINGS: 'sutra_settings'
};

// Sync Engine global variables
let isCloudSyncEnabled = false;
let syncKey = ""; 
let firebaseRef = null;
let isUpdatingFromCloud = false;

const DEFAULT_CATALOG = [
    { id: 'cat-1', name: 'Blouse Stitching (Simple)', category: 'Stitching', price: 900 },
    { id: 'cat-2', name: 'Blouse Stitching (Designer)', category: 'Stitching', price: 2000 },
    { id: 'cat-3', name: 'Lehenga Stitching (Designer)', category: 'Stitching', price: 6000 },
    { id: 'cat-4', name: 'Anarkali Suit Stitching', category: 'Stitching', price: 3800 },
    { id: 'cat-5', name: 'Kurti Stitching (Straight)', category: 'Stitching', price: 1200 },
    { id: 'cat-6', name: 'Salwar / Pants Stitching', category: 'Stitching', price: 800 },
    { id: 'cat-7', name: 'Premium Banarasi Silk Fabric (meter)', category: 'Fabric', price: 1500 },
    { id: 'cat-8', name: 'Organza Floral Fabric (meter)', category: 'Fabric', price: 850 },
    { id: 'cat-9', name: 'Designer Dupatta (Organza)', category: 'Ready-made', price: 1800 },
    { id: 'cat-10', name: 'Alteration / Fitting Service', category: 'Stitching', price: 300 }
];

const DEFAULT_CUSTOMERS = {
    "9876543210": {
        phone: "9876543210",
        name: "Aaradhya Sharma",
        email: "aaradhya@example.com",
        address: "Block C, Nirvana Country, Gurugram",
        measurements: {
            chest: "34",
            waist: "28",
            hips: "36",
            shoulder: "14",
            sleeveLength: "17",
            sleeveRound: "11",
            frontNeck: "7.5",
            backNeck: "9",
            lengthKurti: "44",
            lengthPants: "37"
        },
        notes: "Prefers soft lining in all kurtis. Prefers neck styles deep."
    },
    "9911223344": {
        phone: "9911223344",
        name: "Meera Patel",
        email: "meera.patel@gmail.com",
        address: "Ghatkopar East, Mumbai",
        measurements: {
            chest: "38",
            waist: "32",
            hips: "40",
            shoulder: "15",
            sleeveLength: "15",
            sleeveRound: "12",
            frontNeck: "7",
            backNeck: "7.5",
            lengthKurti: "40",
            lengthPants: "36"
        },
        notes: "Prefers loop buttons on the back neck."
    },
    "9822334455": {
        phone: "9822334455",
        name: "Priya Nair",
        email: "priya.nair@live.com",
        address: "Indiranagar, Bangalore",
        measurements: {
            chest: "36",
            waist: "30",
            hips: "38",
            shoulder: "14.5",
            sleeveLength: "18",
            sleeveRound: "11.5",
            frontNeck: "8",
            backNeck: "6",
            lengthKurti: "42",
            lengthPants: "38"
        },
        notes: "Ensure extra margin (2 inches) in side seams."
    }
};

const DEFAULT_INVOICES = [
    {
        id: "SUTRA-1001",
        date: "2026-08-10",
        customerName: "Aaradhya Sharma",
        customerPhone: "9876543210",
        customerEmail: "aaradhya@example.com",
        deliveryDate: "2026-08-20",
        trialDate: "2026-08-18",
        items: [
            { description: "Lehenga Stitching (Designer)", type: "service", price: 6000, quantity: 1, total: 6000 },
            { description: "Organza Floral Fabric (meter)", type: "product", price: 850, quantity: 4, total: 3400 }
        ],
        measurements: {
            chest: "34", waist: "28", hips: "36", shoulder: "14",
            sleeveLength: "17", sleeveRound: "11", frontNeck: "7.5", backNeck: "9",
            lengthKurti: "44", lengthPants: "37"
        },
        subtotal: 9400,
        discount: 400,
        tax: 450,
        grandTotal: 9450,
        advancePaid: 5000,
        balanceDue: 4450,
        paymentMethod: "UPI",
        paymentStatus: "Partial",
        orderStatus: "Trial",
        notes: "Trial scheduled for today morning. High-priority lehenga."
    },
    {
        id: "SUTRA-1002",
        date: "2026-08-12",
        customerName: "Meera Patel",
        customerPhone: "9911223344",
        customerEmail: "meera.patel@gmail.com",
        deliveryDate: "2026-08-18",
        trialDate: "2026-08-16",
        items: [
            { description: "Blouse Stitching (Designer)", type: "service", price: 2000, quantity: 1, total: 2000 },
            { description: "Alteration / Fitting Service", type: "service", price: 300, quantity: 2, total: 600 }
        ],
        measurements: {
            chest: "38", waist: "32", hips: "40", shoulder: "15",
            sleeveLength: "15", sleeveRound: "12", frontNeck: "7", backNeck: "7.5",
            lengthKurti: "40", lengthPants: "36"
        },
        subtotal: 2600,
        discount: 0,
        tax: 0,
        grandTotal: 2600,
        advancePaid: 2600,
        balanceDue: 0,
        paymentMethod: "Cash",
        paymentStatus: "Paid",
        orderStatus: "Ready",
        notes: "Completed. Packaging done. Customer arriving today."
    },
    {
        id: "SUTRA-1003",
        date: "2026-08-15",
        customerName: "Priya Nair",
        customerPhone: "9822334455",
        customerEmail: "priya.nair@live.com",
        deliveryDate: "2026-08-25",
        trialDate: "2026-08-23",
        items: [
            { description: "Anarkali Suit Stitching", type: "service", price: 3800, quantity: 1, total: 3800 },
            { description: "Premium Banarasi Silk Fabric (meter)", type: "product", price: 1500, quantity: 5, total: 7500 }
        ],
        measurements: {
            chest: "36", waist: "30", hips: "38", shoulder: "14.5",
            sleeveLength: "18", sleeveRound: "11.5", frontNeck: "8", backNeck: "6",
            lengthKurti: "42", lengthPants: "38"
        },
        subtotal: 11300,
        discount: 800,
        tax: 525,
        grandTotal: 11025,
        advancePaid: 6000,
        balanceDue: 5025,
        paymentMethod: "Bank Transfer",
        paymentStatus: "Partial",
        orderStatus: "Stitching",
        notes: "Work in progress. Master tailor is stitching."
    }
];

const DEFAULT_SETTINGS = {
    storeName: "Sutra by Suchi",
    storeSub: "Boutique • Ladies Dress • Manufacturers & Sellers",
    tagline: "from our threads to your style",
    phone: "+91 73537 73555",
    email: "sutrabysuchi@gmail.com",
    instagram: "@sutra_by_suchi",
    website: "SutraBySuchi.com",
    address: "D. No. 31/2, First Floor, Near Muttarayana Swamy Temple, Dasanapura Hobli, Kadabagere - 562130, Bengaluru North, Karnataka",
    currency: "₹",
    gstPercentage: 5,
    terms: [
        "Delivery subject to collection notice.",
        "Advance payment of 50% is mandatory for custom orders.",
        "Measurements will be preserved for 1 year.",
        "Please collect orders within 30 days of readiness notification."
    ]
};

// Database Access Logic
function initDB() {
    // 1. Settings Init
    try {
        const val = localStorage.getItem(STORE_KEYS.SETTINGS);
        if (!val || JSON.parse(val).phone === "+91 98765 43210") {
            localStorage.setItem(STORE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
        }
    } catch (e) {
        localStorage.setItem(STORE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
    
    // 2. Catalog Init
    try {
        const val = localStorage.getItem(STORE_KEYS.CATALOG);
        if (!val || !Array.isArray(JSON.parse(val)) || JSON.parse(val).length === 0) {
            localStorage.setItem(STORE_KEYS.CATALOG, JSON.stringify(DEFAULT_CATALOG));
        }
    } catch (e) {
        localStorage.setItem(STORE_KEYS.CATALOG, JSON.stringify(DEFAULT_CATALOG));
    }
    
    // 3. Customers Init
    try {
        const val = localStorage.getItem(STORE_KEYS.CUSTOMERS);
        if (!val || typeof JSON.parse(val) !== 'object' || Array.isArray(JSON.parse(val)) || Object.keys(JSON.parse(val)).length === 0) {
            localStorage.setItem(STORE_KEYS.CUSTOMERS, JSON.stringify(DEFAULT_CUSTOMERS));
        }
    } catch (e) {
        localStorage.setItem(STORE_KEYS.CUSTOMERS, JSON.stringify(DEFAULT_CUSTOMERS));
    }
    
    // 4. Invoices Init
    try {
        const val = localStorage.getItem(STORE_KEYS.INVOICES);
        if (!val || !Array.isArray(JSON.parse(val)) || JSON.parse(val).length === 0) {
            localStorage.setItem(STORE_KEYS.INVOICES, JSON.stringify(DEFAULT_INVOICES));
        }
    } catch (e) {
        localStorage.setItem(STORE_KEYS.INVOICES, JSON.stringify(DEFAULT_INVOICES));
    }
}

function getSettings() {
    try {
        const val = localStorage.getItem(STORE_KEYS.SETTINGS);
        return val ? JSON.parse(val) : DEFAULT_SETTINGS;
    } catch (e) {
        console.error("Error loading settings:", e);
        return DEFAULT_SETTINGS;
    }
}

function saveSettings(settings) {
    localStorage.setItem(STORE_KEYS.SETTINGS, JSON.stringify(settings));
    checkAndSyncCloud();
    return settings;
}

function getCatalog() {
    try {
        const val = localStorage.getItem(STORE_KEYS.CATALOG);
        return val ? JSON.parse(val) : DEFAULT_CATALOG;
    } catch (e) {
        console.error("Error loading catalog:", e);
        return DEFAULT_CATALOG;
    }
}

// saveCatalog definition starts below here


function saveCatalog(catalog) {
    localStorage.setItem(STORE_KEYS.CATALOG, JSON.stringify(catalog));
    checkAndSyncCloud();
    return catalog;
}

function getCustomers() {
    try {
        const val = localStorage.getItem(STORE_KEYS.CUSTOMERS);
        return val ? JSON.parse(val) : DEFAULT_CUSTOMERS;
    } catch (e) {
        console.error("Error loading customers:", e);
        return DEFAULT_CUSTOMERS;
    }
}

function getCustomer(phone) {
    const customers = getCustomers();
    return customers[phone] || null;
}

function saveCustomer(customer) {
    const customers = getCustomers();
    customers[customer.phone] = customer;
    localStorage.setItem(STORE_KEYS.CUSTOMERS, JSON.stringify(customers));
    checkAndSyncCloud();
    return customer;
}

function getInvoices() {
    try {
        const val = localStorage.getItem(STORE_KEYS.INVOICES);
        return val ? JSON.parse(val) : DEFAULT_INVOICES;
    } catch (e) {
        console.error("Error loading invoices:", e);
        return DEFAULT_INVOICES;
    }
}

function getInvoice(id) {
    const invoices = getInvoices();
    return invoices.find(inv => inv.id === id) || null;
}

function saveInvoice(invoice) {
    const invoices = getInvoices();
    const index = invoices.findIndex(inv => inv.id === invoice.id);
    
    if (index > -1) {
        invoices[index] = invoice;
    } else {
        invoices.push(invoice);
    }
    
    localStorage.setItem(STORE_KEYS.INVOICES, JSON.stringify(invoices));
    checkAndSyncCloud();
    
    if (invoice.customerPhone) {
        const existingCustomer = getCustomer(invoice.customerPhone) || {
            phone: invoice.customerPhone,
            name: invoice.customerName,
            email: invoice.customerEmail || "",
            address: ""
        };
        existingCustomer.name = invoice.customerName;
        if (invoice.measurements) {
            existingCustomer.measurements = invoice.measurements;
        }
        saveCustomer(existingCustomer);
    }
    
    return invoice;
}

function deleteInvoice(id) {
    let invoices = getInvoices();
    invoices = invoices.filter(inv => inv.id !== id);
    localStorage.setItem(STORE_KEYS.INVOICES, JSON.stringify(invoices));
    checkAndSyncCloud();
}

function deleteCatalogItem(id) {
    let catalog = getCatalog();
    catalog = catalog.filter(item => item.id !== id);
    saveCatalog(catalog);
}

function saveCatalogItem(item) {
    const catalog = getCatalog();
    const idx = catalog.findIndex(i => i.id === item.id);
    if (idx > -1) {
        catalog[idx] = item;
    } else {
        catalog.push(item);
    }
    saveCatalog(catalog);
    return item;
}

function generateNextInvoiceNumber() {
    const invoices = getInvoices();
    if (invoices.length === 0) return "SUTRA-1001";
    
    const lastId = invoices[invoices.length - 1].id;
    const match = lastId.match(/SUTRA-(\d+)/);
    if (match) {
        const num = parseInt(match[1]) + 1;
        return `SUTRA-${num}`;
    }
    return `SUTRA-${1000 + invoices.length + 1}`;
}

function exportDataJSON() {
    const data = {
        settings: getSettings(),
        catalog: getCatalog(),
        customers: getCustomers(),
        invoices: getInvoices()
    };
    return JSON.stringify(data, null, 2);
}

function importDataJSON(jsonString) {
    try {
        const data = JSON.parse(jsonString);
        if (data.settings) localStorage.setItem(STORE_KEYS.SETTINGS, JSON.stringify(data.settings));
        if (data.catalog) localStorage.setItem(STORE_KEYS.CATALOG, JSON.stringify(data.catalog));
        if (data.customers) localStorage.setItem(STORE_KEYS.CUSTOMERS, JSON.stringify(data.customers));
        if (data.invoices) localStorage.setItem(STORE_KEYS.INVOICES, JSON.stringify(data.invoices));
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}


// =========================================================================
// 2. UI VIEW & RENDER LAYER
// =========================================================================

const DOM = {
    tabs: document.querySelectorAll('.menu-link'),
    sections: document.querySelectorAll('.tab-content'),
    pageTitle: document.getElementById('page-display-title'),
    
    kpiSales: document.getElementById('kpi-sales'),
    kpiActiveOrders: document.getElementById('kpi-active-orders'),
    kpiDues: document.getElementById('kpi-dues'),
    
    dashboardRecentInvoices: document.getElementById('dashboard-recent-invoices-tbody'),
    dashboardUrgentOrders: document.getElementById('dashboard-urgent-orders-list'),
    quickBillBtn: document.getElementById('btn-quick-bill'),
    
    billPhone: document.getElementById('bill-cust-phone'),
    billName: document.getElementById('bill-cust-name'),
    billEmail: document.getElementById('bill-cust-email'),
    billAddress: document.getElementById('bill-cust-address'),
    billDeliveryDate: document.getElementById('bill-delivery-date'),
    billNotes: document.getElementById('bill-notes'),
    invoiceNumberDisplay: document.getElementById('bill-invoice-number-display'),
    invoiceItemsWrapper: document.getElementById('invoice-items-wrapper'),
    btnAddRow: document.getElementById('btn-add-invoice-row'),
    btnSelectCatalog: document.getElementById('btn-select-catalog-item'),
    discountInput: document.getElementById('calc-discount-input'),
    advanceInput: document.getElementById('calc-advance-input'),
    subtotalDisplay: document.getElementById('calc-subtotal'),
    taxRateDisplay: document.getElementById('calc-tax-rate'),
    taxAmountDisplay: document.getElementById('calc-tax-amount'),
    grandTotalDisplay: document.getElementById('calc-grandtotal'),
    balanceDisplay: document.getElementById('calc-balance'),
    payMethodSelect: document.getElementById('bill-pay-method'),
    orderStatusSelect: document.getElementById('bill-order-status'),
    btnSaveInvoice: document.getElementById('btn-save-invoice'),
    btnSavePrintInvoice: document.getElementById('btn-save-print-invoice'),
    phoneSuggestions: document.getElementById('phone-suggestions'),
    
    orderSearch: document.getElementById('order-board-search'),
    lists: {
        Pending: document.getElementById('list-Pending'),
        Cutting: document.getElementById('list-Cutting'),
        Stitching: document.getElementById('list-Stitching'),
        Trial: document.getElementById('list-Trial'),
        Ready: document.getElementById('list-Ready')
    },
    counts: {
        Pending: document.getElementById('count-Pending'),
        Cutting: document.getElementById('count-Cutting'),
        Stitching: document.getElementById('count-Stitching'),
        Trial: document.getElementById('count-Trial'),
        Ready: document.getElementById('count-Ready')
    },
    
    customerSearch: document.getElementById('customer-search-input'),
    customersTableTbody: document.getElementById('customers-table-tbody'),
    
    catalogSearch: document.getElementById('catalog-search-input'),
    catalogTableTbody: document.getElementById('catalog-table-tbody'),
    catalogForm: document.getElementById('catalog-add-form'),
    catalogItemId: document.getElementById('catalog-item-id'),
    catalogItemName: document.getElementById('catalog-name'),
    catalogCategory: document.getElementById('catalog-category'),
    catalogPrice: document.getElementById('catalog-price'),
    btnCancelCatalogEdit: document.getElementById('btn-cancel-catalog-edit'),
    
    settingsForm: document.getElementById('settings-form'),
    setStoreName: document.getElementById('set-store-name'),
    setStoreSub: document.getElementById('set-store-sub'),
    setTagline: document.getElementById('set-tagline'),
    setPhone: document.getElementById('set-phone'),
    setEmail: document.getElementById('set-email'),
    setInstagram: document.getElementById('set-instagram'),
    setWebsite: document.getElementById('set-website'),
    setAddress: document.getElementById('set-address'),
    setCurrency: document.getElementById('set-currency'),
    setGst: document.getElementById('set-gst'),
    setTerms: document.getElementById('set-terms'),
    btnExportBackup: document.getElementById('btn-export-backup'),
    btnTriggerImport: document.getElementById('btn-trigger-import'),
    importFile: document.getElementById('import-backup-file'),
    btnResetDb: document.getElementById('btn-reset-db'),
    
    modalInvoicePrint: document.getElementById('modal-invoice-print'),
    printableInvoiceContent: document.getElementById('printable-invoice-content'),
    btnPrintAction: document.getElementById('btn-print-action'),
    
    modalMeasurement: document.getElementById('modal-measurement-editor'),
    modalMeasCustomerTitle: document.getElementById('modal-measurement-customer-title'),
    modalMeasCustomerPhone: document.getElementById('modal-meas-customer-phone'),
    modalMeasForm: document.getElementById('modal-measurement-form'),
    btnSaveMeasurementModal: document.getElementById('btn-save-measurement-modal'),
    btnCloseMeasurementModal: document.getElementById('btn-close-measurement-modal'),
    btnCloseMeasurementModalSec: document.getElementById('btn-close-measurement-modal-sec'),
    
    modalCatalogSelector: document.getElementById('modal-catalog-selector'),
    catalogSelectorSearch: document.getElementById('catalog-selector-search'),
    catalogSelectorTbody: document.getElementById('catalog-selector-tbody'),
    
    measChest: document.getElementById('meas-chest'),
    measWaist: document.getElementById('meas-waist'),
    measHips: document.getElementById('meas-hips'),
    measShoulder: document.getElementById('meas-shoulder'),
    measSleeveLength: document.getElementById('meas-sleeve-length'),
    measSleeveRound: document.getElementById('meas-sleeve-round'),
    measFrontNeck: document.getElementById('meas-front-neck'),
    measBackNeck: document.getElementById('meas-back-neck'),
    measLenKurti: document.getElementById('meas-len-kurti'),
    measLenPants: document.getElementById('meas-len-pants'),
    
    modalPendingDues: document.getElementById('modal-pending-dues'),
    btnCloseDuesModal: document.getElementById('btn-close-dues-modal'),
    duesModalTbody: document.getElementById('dues-modal-tbody'),
    
    historyDuesSearch: document.getElementById('history-dues-search'),
    historyDuesTbody: document.getElementById('history-dues-tbody'),
    historyStartDate: document.getElementById('history-start-date'),
    historyEndDate: document.getElementById('history-end-date'),
    historySalesCount: document.getElementById('history-sales-count'),
    historySalesTotal: document.getElementById('history-sales-total'),
    historySalesTbody: document.getElementById('history-sales-tbody'),
    
    modalStatementPrint: document.getElementById('modal-statement-print'),
    printableStatementContent: document.getElementById('printable-statement-content'),
    btnPrintStatementAction: document.getElementById('btn-print-statement-action'),
    btnExportStatement: document.getElementById('btn-export-statement'),
    
    syncBoutiqueId: document.getElementById('sync-boutique-id'),
    syncPasscode: document.getElementById('sync-passcode'),
    syncCustomUrl: document.getElementById('sync-custom-url'),
    btnEnableSync: document.getElementById('btn-enable-sync'),
    btnDisableSync: document.getElementById('btn-disable-sync'),
    syncStatusText: document.getElementById('sync-status-text')
};

function formatCurrency(amount) {
    const settings = getSettings();
    return `${settings.currency} ${parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getPaymentBadge(status) {
    let cls = 'badge-unpaid';
    if (status === 'Paid') cls = 'badge-paid';
    if (status === 'Partial') cls = 'badge-partial';
    return `<span class="badge ${cls}">${status}</span>`;
}

function getOrderStatusBadge(status) {
    let cls = 'badge-pending';
    if (status === 'Cutting') cls = 'badge-cutting';
    if (status === 'Stitching') cls = 'badge-stitching';
    if (status === 'Trial') cls = 'badge-trial';
    if (status === 'Ready') cls = 'badge-ready';
    if (status === 'Delivered') cls = 'badge-delivered';
    return `<span class="badge ${cls}">${status}</span>`;
}

function initNavigation() {
    DOM.tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = tab.getAttribute('data-tab');
            switchTab(targetTab);
        });
    });
    
    DOM.quickBillBtn.addEventListener('click', () => {
        switchTab('billing-tab');
    });
}

function switchTab(tabId) {
    DOM.tabs.forEach(t => {
        if (t.getAttribute('data-tab') === tabId) {
            t.classList.add('active');
        } else {
            t.classList.remove('active');
        }
    });
    
    DOM.sections.forEach(sec => {
        if (sec.id === tabId) {
            sec.classList.add('active');
        } else {
            sec.classList.remove('active');
        }
    });
    
    const activeLinkText = document.querySelector(`.menu-link[data-tab="${tabId}"] span`).textContent;
    DOM.pageTitle.textContent = activeLinkText;
    
    // Dispatch local event for internal update alerts
    window.dispatchEvent(new CustomEvent('tabChanged', { detail: { tabId } }));
}

function renderDashboard() {
    const invoices = getInvoices();
    const today = new Date();
    
    let totalSales = 0;
    let pendingDues = 0;
    let activeOrdersCount = 0;
    
    invoices.forEach(inv => {
        totalSales += inv.grandTotal;
        pendingDues += inv.balanceDue;
        
        if (inv.orderStatus !== 'Delivered') {
            activeOrdersCount++;
        }
    });
    
    DOM.kpiSales.textContent = formatCurrency(totalSales);
    DOM.kpiActiveOrders.textContent = activeOrdersCount;
    DOM.kpiDues.textContent = formatCurrency(pendingDues);
    
    const recentInvoices = [...invoices].reverse().slice(0, 5);
    DOM.dashboardRecentInvoices.innerHTML = '';
    
    if (recentInvoices.length === 0) {
        DOM.dashboardRecentInvoices.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--color-text-muted);">No invoices available. Create your first bill!</td></tr>`;
    } else {
        recentInvoices.forEach(inv => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight: 600; color: var(--color-primary-dark);">${inv.id}</td>
                <td>
                    <div style="font-weight: 500;">${inv.customerName}</div>
                    <div style="font-size: 0.75rem; color: var(--color-text-muted);">${inv.customerPhone}</div>
                </td>
                <td>${inv.date}</td>
                <td style="font-weight: 600;">${formatCurrency(inv.grandTotal)}</td>
                <td>${getPaymentBadge(inv.paymentStatus)}</td>
                <td>${getOrderStatusBadge(inv.orderStatus)}</td>
                <td class="no-print">
                    <button class="btn btn-secondary btn-light btn-view-invoice" data-id="${inv.id}" style="padding: 5px 10px; font-size: 0.75rem; border-radius: 4px;">View</button>
                    <button class="btn btn-secondary btn-danger btn-delete-invoice" data-id="${inv.id}" style="padding: 5px 10px; font-size: 0.75rem; border-radius: 4px; margin-left: 4px;">Delete</button>
                </td>
            `;
            DOM.dashboardRecentInvoices.appendChild(tr);
        });
    }
    
    // Urgent Deliveries List
    DOM.dashboardUrgentOrders.innerHTML = '';
    const urgentOrders = invoices
        .filter(inv => inv.orderStatus !== 'Delivered' && inv.deliveryDate)
        .sort((a, b) => new Date(a.deliveryDate) - new Date(b.deliveryDate))
        .slice(0, 5);
        
    if (urgentOrders.length === 0) {
        DOM.dashboardUrgentOrders.innerHTML = `<li style="text-align: center; padding: 20px; color: var(--color-text-muted);">No active stitching orders.</li>`;
    } else {
        urgentOrders.forEach(ord => {
            const delivery = new Date(ord.deliveryDate);
            const daysLeft = Math.ceil((delivery - today) / (1000 * 60 * 60 * 24));
            
            let urgencyClass = '';
            let urgencyText = `Due in ${daysLeft} days`;
            if (daysLeft < 0) {
                urgencyClass = 'due-red';
                urgencyText = `Overdue by ${Math.abs(daysLeft)} days`;
            } else if (daysLeft === 0) {
                urgencyClass = 'due-red';
                urgencyText = `Due TODAY`;
            } else if (daysLeft === 1) {
                urgencyText = `Due TOMORROW`;
            }
            
            const li = document.createElement('li');
            li.className = 'mini-order-item';
            li.innerHTML = `
                <div class="mini-order-details">
                    <h4>${ord.customerName} (${ord.id})</h4>
                    <p>${ord.items.map(i => i.description).join(', ')}</p>
                </div>
                <div style="text-align: right;">
                    <div style="font-weight: 500; font-size: 0.8rem;" class="${urgencyClass}">${urgencyText}</div>
                    <div style="margin-top: 4px;">${getOrderStatusBadge(ord.orderStatus)}</div>
                </div>
            `;
            DOM.dashboardUrgentOrders.appendChild(li);
        });
    }
}

function renderStitchingBoard(filterQuery = '') {
    const invoices = getInvoices();
    const today = new Date();
    today.setHours(0,0,0,0);
    
    Object.keys(DOM.lists).forEach(status => {
        DOM.lists[status].innerHTML = '';
    });
    
    const activeInvoices = invoices.filter(inv => inv.orderStatus !== 'Delivered');
    const counts = { Pending: 0, Cutting: 0, Stitching: 0, Trial: 0, Ready: 0 };
    
    activeInvoices.forEach(inv => {
        if (filterQuery) {
            const q = filterQuery.toLowerCase();
            const nameMatch = inv.customerName.toLowerCase().includes(q);
            const phoneMatch = inv.customerPhone.includes(q);
            const idMatch = inv.id.toLowerCase().includes(q);
            const itemMatch = inv.items.some(i => (i.description || "").toLowerCase().includes(q));
            if (!nameMatch && !phoneMatch && idMatch && !itemMatch) return;
            if (!nameMatch && !phoneMatch && !idMatch && !itemMatch) return;
        }
        
        const status = inv.orderStatus;
        if (!DOM.lists[status]) return;
        
        counts[status]++;
        
        const delivery = new Date(inv.deliveryDate);
        delivery.setHours(0,0,0,0);
        const daysLeft = Math.round((delivery - today) / (1000 * 60 * 60 * 24));
        
        let overdueClass = daysLeft <= 1 ? 'overdue' : '';
        let dueClass = daysLeft <= 1 ? 'due-red' : '';
        let dueText = daysLeft === 0 ? 'Today' : daysLeft === 1 ? 'Tomorrow' : inv.deliveryDate;
        if (daysLeft < 0) {
            dueText = `Overdue by ${Math.abs(daysLeft)}d`;
        }
        
        const card = document.createElement('div');
        card.className = `kanban-card ${overdueClass}`;
        card.setAttribute('data-id', inv.id);
        
        card.innerHTML = `
            <div class="kanban-card-title">${inv.customerName}</div>
            <div class="kanban-card-meta">
                <span style="font-weight:600; color: var(--color-primary);">${inv.id}</span>
                <span style="margin-left: 6px;">${inv.items.map(i => `${i.quantity}x ${i.description}`).join(', ')}</span>
            </div>
            ${inv.notes ? `<div style="font-size:0.7rem; color: var(--color-text-muted); background: #FAF3F0; padding: 4px 8px; border-radius: 4px; margin-bottom: 8px;">"${inv.notes}"</div>` : ''}
            <div class="kanban-card-dates" style="display: flex; justify-content: flex-end;">
                <span class="urgency ${dueClass}">Due: ${dueText}</span>
            </div>
            <div class="kanban-card-actions no-print">
                <button class="btn-card-move-back" data-id="${inv.id}" style="${status === 'Pending' ? 'visibility:hidden;' : ''}">&larr;</button>
                <button class="btn-card-view" data-id="${inv.id}">View Bill</button>
                <button class="btn-card-move-forward" data-id="${inv.id}" data-current="${status}">&rarr;</button>
            </div>
        `;
        DOM.lists[status].appendChild(card);
    });
    
    Object.keys(DOM.counts).forEach(status => {
        DOM.counts[status].textContent = counts[status];
    });
}

function renderCustomersDirectory(filterQuery = '') {
    const customers = getCustomers();
    const invoices = getInvoices();
    
    DOM.customersTableTbody.innerHTML = '';
    const list = Object.values(customers);
    
    const filteredList = list.filter(cust => {
        if (!filterQuery) return true;
        const q = filterQuery.toLowerCase();
        return cust.name.toLowerCase().includes(q) || cust.phone.includes(q) || (cust.email && cust.email.toLowerCase().includes(q));
    });
    
    if (filteredList.length === 0) {
        DOM.customersTableTbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--color-text-muted);">No matching customers found.</td></tr>`;
        return;
    }
    
    filteredList.forEach(cust => {
        const orderCount = invoices.filter(inv => inv.customerPhone === cust.phone).length;
        const m = cust.measurements || {};
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600; color: var(--color-primary-dark);">${cust.name}</td>
            <td>${cust.phone}</td>
            <td style="font-size: 0.85rem; color: var(--color-text-muted);">${cust.email || 'N/A'}</td>
            <td style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.85rem;">${cust.address || 'N/A'}</td>
            <td style="text-align:center; font-weight: 500;">${m.chest ? `${m.chest}"` : '-'}</td>
            <td style="text-align:center; font-weight: 500;">${m.waist ? `${m.waist}"` : '-'}</td>
            <td style="text-align:center; font-weight: 500;">${m.hips ? `${m.hips}"` : '-'}</td>
            <td style="text-align:center; font-weight: 500;">${m.lengthKurti ? `${m.lengthKurti}"` : '-'}</td>
            <td class="no-print">
                <button class="btn btn-secondary btn-light btn-edit-measurements" data-phone="${cust.phone}" style="padding: 5px 12px; font-size: 0.75rem; border-radius: 4px;">
                    Edit Measurements (${orderCount} bills)
                </button>
            </td>
        `;
        DOM.customersTableTbody.appendChild(tr);
    });
}

function renderCatalog(filterQuery = '') {
    const catalog = getCatalog();
    DOM.catalogTableTbody.innerHTML = '';
    
    const filteredList = catalog.filter(item => {
        if (!filterQuery) return true;
        const q = filterQuery.toLowerCase();
        return item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    });
    
    if (filteredList.length === 0) {
        DOM.catalogTableTbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--color-text-muted);">No catalog items.</td></tr>`;
        return;
    }
    
    filteredList.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 500;">${item.name}</td>
            <td><span class="badge" style="background-color: rgba(197, 160, 89, 0.12); color: var(--color-primary-dark);">${item.category}</span></td>
            <td style="font-weight: 600; color: var(--color-primary);">${formatCurrency(item.price)}</td>
            <td style="text-align: right;" class="no-print">
                <button class="btn btn-secondary btn-light btn-edit-catalog" data-id="${item.id}" style="padding: 5px 10px; font-size: 0.75rem; border-radius: 4px;">Edit</button>
                <button class="btn btn-secondary btn-danger btn-delete-catalog" data-id="${item.id}" style="padding: 5px 10px; font-size: 0.75rem; border-radius: 4px; margin-left: 4px;">Delete</button>
            </td>
        `;
        DOM.catalogTableTbody.appendChild(tr);
    });
}

function renderCatalogSelector(filterQuery = '') {
    const catalog = getCatalog();
    DOM.catalogSelectorTbody.innerHTML = '';
    
    const filteredList = catalog.filter(item => {
        if (!filterQuery) return true;
        const q = filterQuery.toLowerCase();
        return item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    });
    
    if (filteredList.length === 0) {
        DOM.catalogSelectorTbody.innerHTML = `<tr><td colspan="3" style="text-align:center;">No matching items.</td></tr>`;
        return;
    }
    
    filteredList.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="font-weight: 600;">${item.name}</div>
                <div style="font-size:0.7rem; color: var(--color-text-muted);">${item.category}</div>
            </td>
            <td style="font-weight: 600; color: var(--color-primary);">${formatCurrency(item.price)}</td>
            <td style="text-align: right;">
                <button class="btn btn-gold btn-add-selected-item" data-id="${item.id}" style="padding: 4px 10px; font-size: 0.7rem;">Select</button>
            </td>
        `;
        DOM.catalogSelectorTbody.appendChild(tr);
    });
}

function renderPrintInvoice(invoice) {
    const settings = getSettings();
    const m = invoice.measurements || {};
    const hasMeasurements = Object.values(m).some(val => val !== "" && val !== null);
    
    let measurementsHTML = '';
    if (hasMeasurements) {
        measurementsHTML = `
            <div class="print-measurements-panel">
                <h4 style="margin-bottom: 6px; font-size: 0.8rem; font-family: var(--font-header); border-bottom: 1px dashed var(--color-gold); padding-bottom: 4px;">Measurements (Tailor Ref)</h4>
                <div class="print-measurements-grid" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; font-size: 0.75rem;">
                    ${m.chest ? `<div><span>Chest/Bust:</span> <span class="val" style="font-weight:600;">${m.chest}"</span></div>` : ''}
                    ${m.waist ? `<div><span>Waist:</span> <span class="val" style="font-weight:600;">${m.waist}"</span></div>` : ''}
                    ${m.hips ? `<div><span>Hips:</span> <span class="val" style="font-weight:600;">${m.hips}"</span></div>` : ''}
                    ${m.shoulder ? `<div><span>Shoulder:</span> <span class="val" style="font-weight:600;">${m.shoulder}"</span></div>` : ''}
                    ${m.sleeveLength ? `<div><span>Sleeve L:</span> <span class="val" style="font-weight:600;">${m.sleeveLength}"</span></div>` : ''}
                    ${m.sleeveRound ? `<div><span>Sleeve Rd:</span> <span class="val" style="font-weight:600;">${m.sleeveRound}"</span></div>` : ''}
                    ${m.frontNeck ? `<div><span>Front Neck:</span> <span class="val" style="font-weight:600;">${m.frontNeck}"</span></div>` : ''}
                    ${m.backNeck ? `<div><span>Back Neck:</span> <span class="val" style="font-weight:600;">${m.backNeck}"</span></div>` : ''}
                    ${m.lengthKurti ? `<div><span>Kurti L:</span> <span class="val" style="font-weight:600;">${m.lengthKurti}"</span></div>` : ''}
                    ${m.lengthPants ? `<div><span>Pants L:</span> <span class="val" style="font-weight:600;">${m.lengthPants}"</span></div>` : ''}
                </div>
            </div>
        `;
    }
    
    let itemsHTML = '';
    invoice.items.forEach((item, index) => {
        itemsHTML += `
            <tr style="border-bottom: 1px solid var(--color-bg-medium);">
                <td style="text-align: center; padding: 6px;">${index + 1}</td>
                <td style="padding: 6px;">
                    <div style="font-weight: 600; font-size: 0.85rem;">${item.description}</div>
                    <div style="font-size:0.7rem; color:#777; text-transform: uppercase;">${item.type}</div>
                </td>
                <td style="text-align: right; padding: 6px; font-size: 0.85rem;">${formatCurrency(item.price)}</td>
                <td style="text-align: center; padding: 6px; font-size: 0.85rem;">${item.quantity}</td>
                <td style="text-align: right; padding: 6px; font-weight: 600; font-size: 0.85rem;">${formatCurrency(item.total)}</td>
            </tr>
        `;
    });
    
    let termsHTML = '';
    if (settings.terms && settings.terms.length > 0) {
        termsHTML = `
            <h5 style="margin-bottom: 4px; font-size: 0.7rem; color: var(--color-primary-dark);">Terms & Conditions:</h5>
            <ol style="margin: 0; padding-left: 12px; font-size: 0.65rem; color: var(--color-text-muted);">
                ${settings.terms.slice(0, 3).map(t => `<li>${t}</li>`).join('')}
            </ol>
        `;
    }
    
    DOM.printableInvoiceContent.innerHTML = `
        <div class="invoice-print-header" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--color-gold); padding-bottom: 10px; margin-bottom: 10px;">
            <div class="invoice-brand-logo">
                <img src="logo.jpg" alt="Sutra Logo" style="height: 90px; width: auto; object-fit: contain;">
            </div>
            <div class="invoice-details-meta" style="text-align: right; font-size: 0.8rem; color: var(--color-text-dark);">
                <h1 style="font-family: var(--font-header); font-size: 1.2rem; color: var(--color-primary); margin: 0;">INVOICE</h1>
                <p><strong>Bill No:</strong> ${invoice.id}</p>
                <p><strong>Invoice Date:</strong> ${invoice.date}</p>
                ${invoice.deliveryDate ? `<p><strong>Delivery Date:</strong> ${invoice.deliveryDate}</p>` : ''}
            </div>
        </div>
        
        <div style="font-size:0.7rem; margin: -5px 0 10px 0; color: var(--color-text-muted); line-height: 1.45; text-align: left;">
            <div style="font-weight: 700; color: var(--color-primary-dark); font-size: 0.75rem;">
                ${settings.storeName} &mdash; ${settings.storeSub || "Boutique • Ladies Dress • Manufacturers & Sellers"}
            </div>
            ${settings.tagline ? `<div style="font-style: italic; font-size: 0.65rem; color: var(--color-gold-dark); margin-bottom: 2px;">"${settings.tagline}"</div>` : ''}
            <div>${settings.address}</div>
            <div>
                Phone: <strong>${settings.phone}</strong> | Email: <strong>${settings.email}</strong>
                ${settings.instagram ? ` | Instagram: <strong>${settings.instagram}</strong>` : ''}
                ${settings.website ? ` | Website: <strong>${settings.website}</strong>` : ''}
            </div>
        </div>
        
        <div class="invoice-billing-info" style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 15px; margin-bottom: 10px; font-size: 0.8rem; border-top: 1px solid var(--color-bg-medium); border-bottom: 1px solid var(--color-bg-medium); padding: 8px 0;">
            <div class="invoice-info-block">
                <h4 style="font-size: 0.75rem; text-transform: uppercase; color: var(--color-primary); margin-bottom: 4px;">Bill To:</h4>
                <p><strong>Customer Name:</strong> ${invoice.customerName}</p>
                <p><strong>Mobile No:</strong> ${invoice.customerPhone}</p>
                ${invoice.customerEmail ? `<p><strong>Email ID:</strong> ${invoice.customerEmail}</p>` : ''}
                ${invoice.customerAddress ? `<p><strong>Address:</strong> ${invoice.customerAddress}</p>` : ''}
            </div>
            <div class="invoice-info-block">
                <h4 style="font-size: 0.75rem; text-transform: uppercase; color: var(--color-primary); margin-bottom: 4px;">Order Status:</h4>
                <p><strong>Tailoring Stage:</strong> <span style="font-weight:600; color:var(--color-primary-dark);">${invoice.orderStatus}</span></p>
                <p><strong>Payment Status:</strong> <span style="font-weight:600; color:${invoice.balanceDue > 0 ? 'var(--color-danger)' : 'var(--color-success)'}">${invoice.paymentStatus}</span> (${invoice.paymentMethod})</p>
            </div>
        </div>
        
        ${measurementsHTML}
        
        <table class="invoice-print-table" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
            <thead>
                <tr style="background-color: var(--color-primary); color: white;">
                    <th style="width: 8%; text-align: center; padding: 6px; font-size: 0.75rem;">S.No</th>
                    <th style="text-align: left; padding: 6px; font-size: 0.75rem;">Description</th>
                    <th style="width: 18%; text-align: right; padding: 6px; font-size: 0.75rem;">Rate</th>
                    <th style="width: 12%; text-align: center; padding: 6px; font-size: 0.75rem;">Qty</th>
                    <th style="width: 20%; text-align: right; padding: 6px; font-size: 0.75rem;">Total</th>
                </tr>
            </thead>
            <tbody>
                ${itemsHTML}
            </tbody>
        </table>
        
        <div class="invoice-print-summary" style="display: flex; justify-content: space-between; margin-bottom: 15px;">
            <div class="invoice-notes-terms" style="width: 48%;">
                ${invoice.notes ? `<div style="margin-bottom:8px;"><h5 style="margin:0 0 2px 0; font-size:0.7rem; color: var(--color-primary);">Notes:</h5><p style="font-style: italic; font-size:0.65rem; margin:0;">"${invoice.notes}"</p></div>` : ''}
                ${termsHTML}
            </div>
            <div class="invoice-print-totals" style="width: 48%; font-size: 0.8rem;">
                <table style="width: 100%;">
                    <tr>
                        <td style="padding: 3px 6px;">Subtotal:</td>
                        <td style="text-align: right; padding: 3px 6px;">${formatCurrency(invoice.subtotal)}</td>
                    </tr>
                    ${invoice.discount > 0 ? `
                    <tr>
                        <td style="padding: 3px 6px;">Discount:</td>
                        <td style="text-align: right; padding: 3px 6px; color: var(--color-danger);">- ${formatCurrency(invoice.discount)}</td>
                    </tr>` : ''}
                    ${invoice.tax > 0 ? `
                    <tr>
                        <td style="padding: 3px 6px;">GST (${settings.gstPercentage}%):</td>
                        <td style="text-align: right; padding: 3px 6px;">${formatCurrency(invoice.tax)}</td>
                    </tr>` : ''}
                    <tr class="grand-row" style="font-weight: bold; border-top: 1px solid var(--color-primary);">
                        <td style="padding: 5px 6px; font-size: 0.9rem; color: var(--color-primary-dark);">Grand Total:</td>
                        <td style="text-align: right; padding: 5px 6px; font-size: 0.9rem; color: var(--color-primary-dark);">${formatCurrency(invoice.grandTotal)}</td>
                    </tr>
                    <tr style="color: var(--color-text-muted);">
                        <td style="padding: 3px 6px;">Advance Paid:</td>
                        <td style="text-align: right; padding: 3px 6px; font-weight: 500;">${formatCurrency(invoice.advancePaid)}</td>
                    </tr>
                    <tr style="background-color: var(--color-bg-medium); font-weight: bold;">
                        <td style="padding: 5px 6px; color: ${invoice.balanceDue > 0 ? 'var(--color-danger)' : 'var(--color-success)'};">Balance Due:</td>
                        <td style="text-align: right; padding: 5px 6px; color: ${invoice.balanceDue > 0 ? 'var(--color-danger)' : 'var(--color-success)'};">${formatCurrency(invoice.balanceDue)}</td>
                    </tr>
                </table>
            </div>
        </div>
        
        <div class="invoice-print-footer" style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 15px; border-top: 1px dashed var(--color-bg-medium); padding-top: 10px;">
            <div style="font-size:0.65rem; color: var(--color-text-muted); line-height: 1.3;">
                <p>Thank you for choosing Sutra Premium Boutique!</p>
                <p>Hand-crafted elegance especially for you.</p>
            </div>
            <div class="signature-block" style="text-align: center; width: 150px;">
                <div class="signature-line" style="border-bottom: 1px solid var(--color-text-dark); margin-bottom: 4px; height: 20px;"></div>
                <span style="font-size: 0.65rem; color: var(--color-text-muted);">Authorized Signature</span>
            </div>
        </div>
    `;
}

function renderSettings() {
    const settings = getSettings();
    DOM.setStoreName.value = settings.storeName;
    DOM.setStoreSub.value = settings.storeSub;
    if (DOM.setTagline) DOM.setTagline.value = settings.tagline || "";
    DOM.setPhone.value = settings.phone;
    DOM.setEmail.value = settings.email;
    if (DOM.setInstagram) DOM.setInstagram.value = settings.instagram || "";
    if (DOM.setWebsite) DOM.setWebsite.value = settings.website || "";
    DOM.setAddress.value = settings.address;
    DOM.setCurrency.value = settings.currency;
    DOM.setGst.value = settings.gstPercentage;
    DOM.setTerms.value = settings.terms.join('\n');
    DOM.taxRateDisplay.textContent = settings.gstPercentage;
}


// =========================================================================
// 3. EVENT CONTROL LAYER (App Logic & Interactions)
// =========================================================================

let activeInvoiceItems = [];

// Entry initialization on load
try {
    console.log("Starting Sutra Billing App initialization...");
    // Initialize localstorage dummy database
    initDB();

    // Initialize Routing Navigation
    initNavigation();

    // Render initial tab view (Dashboard)
    renderDashboard();

    // Initialize Cloud Synchronization config
    initCloudSync();

    // Set sidebar headers from settings if elements exist
    const initialSettings = getSettings();
    const storeName = initialSettings.storeName || "Sutra Premium";
    const brandTitleEl = document.querySelector('.brand-title');
    if (brandTitleEl) {
        brandTitleEl.textContent = storeName.split(' ')[0] || "Sutra";
    }
    const brandSubEl = document.querySelector('.brand-subtitle');
    if (brandSubEl) {
        brandSubEl.textContent = initialSettings.storeSub || "By Suchi";
    }

    // Attach event listeners
    attachAppEventListeners();

    // Initialize default billing form
    resetBillingForm();
    console.log("Sutra Billing App initialized successfully!");
} catch (startupError) {
    console.error("Critical Startup Error:", startupError);
    alert("Critical Startup Error:\n" + startupError.message + "\n\nStack:\n" + startupError.stack);
}


window.addEventListener('tabChanged', (e) => {
    const tabId = e.detail.tabId;
    if (tabId === 'dashboard-tab') {
        renderDashboard();
    } else if (tabId === 'orders-tab') {
        renderStitchingBoard(DOM.orderSearch.value);
    } else if (tabId === 'customers-tab') {
        renderCustomersDirectory(DOM.customerSearch.value);
    } else if (tabId === 'catalog-tab') {
        renderCatalog(DOM.catalogSearch.value);
    } else if (tabId === 'settings-tab') {
        renderSettings();
    } else if (tabId === 'history-tab') {
        initHistoryTab();
    } else if (tabId === 'billing-tab') {
        if (activeInvoiceItems.length === 0) {
            resetBillingForm();
        }
    }
});

function attachAppEventListeners() {
    
    // Dashboard actions
    DOM.dashboardRecentInvoices.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-delete-invoice')) {
            const id = e.target.getAttribute('data-id');
            if (confirm(`Are you sure you want to delete invoice ${id}?`)) {
                deleteInvoice(id);
                renderDashboard();
            }
        }
        if (e.target.classList.contains('btn-view-invoice')) {
            const id = e.target.getAttribute('data-id');
            const invoices = getInvoices();
            const inv = invoices.find(i => i.id === id);
            if (inv) {
                renderPrintInvoice(inv);
                DOM.modalInvoicePrint.classList.add('active');
            }
        }
    });

    DOM.btnPrintAction.addEventListener('click', () => {
        window.print();
    });

    // Customer Autocomplete in POS
    DOM.billPhone.addEventListener('input', (e) => {
        const value = e.target.value.trim();
        DOM.phoneSuggestions.innerHTML = '';
        
        if (value.length < 2) {
            DOM.phoneSuggestions.style.display = 'none';
            return;
        }
        
        const customers = getCustomers();
        const matches = Object.values(customers).filter(c => c.phone.includes(value) || c.name.toLowerCase().includes(value.toLowerCase()));
        
        if (matches.length === 0) {
            DOM.phoneSuggestions.style.display = 'none';
            return;
        }
        
        matches.forEach(cust => {
            const li = document.createElement('li');
            li.className = 'autocomplete-suggestion';
            li.innerHTML = `<span>${cust.name}</span><span class="phone">${cust.phone}</span>`;
            li.addEventListener('click', () => {
                selectAutocompleteCustomer(cust);
            });
            DOM.phoneSuggestions.appendChild(li);
        });
        
        DOM.phoneSuggestions.style.display = 'block';
    });

    document.addEventListener('click', (e) => {
        if (!DOM.billPhone.contains(e.target) && !DOM.phoneSuggestions.contains(e.target)) {
            DOM.phoneSuggestions.style.display = 'none';
        }
    });

    function selectAutocompleteCustomer(cust) {
        DOM.billPhone.value = cust.phone;
        DOM.billName.value = cust.name;
        DOM.billEmail.value = cust.email || '';
        DOM.billAddress.value = cust.address || '';
        DOM.billNotes.value = cust.notes || '';
        
        const m = cust.measurements || {};
        DOM.measChest.value = m.chest || '';
        DOM.measWaist.value = m.waist || '';
        DOM.measHips.value = m.hips || '';
        DOM.measShoulder.value = m.shoulder || '';
        DOM.measSleeveLength.value = m.sleeveLength || '';
        DOM.measSleeveRound.value = m.sleeveRound || '';
        DOM.measFrontNeck.value = m.frontNeck || '';
        DOM.measBackNeck.value = m.backNeck || '';
        DOM.measLenKurti.value = m.lengthKurti || '';
        DOM.measLenPants.value = m.lengthPants || '';
        
        DOM.phoneSuggestions.style.display = 'none';
    }

    DOM.btnAddRow.addEventListener('click', () => {
        addInvoiceItemRow("", "service", 0, 1);
    });

    DOM.btnSelectCatalog.addEventListener('click', () => {
        renderCatalogSelector();
        DOM.modalCatalogSelector.classList.add('active');
    });

    DOM.catalogSelectorSearch.addEventListener('input', (e) => {
        renderCatalogSelector(e.target.value);
    });

    DOM.modalCatalogSelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-add-selected-item')) {
            const itemId = e.target.getAttribute('data-id');
            const catalog = getCatalog();
            const selectedItem = catalog.find(i => i.id === itemId);
            
            if (selectedItem) {
                let type = 'service';
                if (selectedItem.category === 'Fabric') type = 'product';
                if (selectedItem.category === 'Ready-made') type = 'product';
                
                addInvoiceItemRow(selectedItem.name, type, selectedItem.price, 1);
                DOM.modalCatalogSelector.classList.remove('active');
                DOM.catalogSelectorSearch.value = '';
            }
        }
    });

    DOM.invoiceItemsWrapper.addEventListener('input', (e) => {
        const row = e.target.closest('.invoice-item-row');
        if (!row) return;
        
        const index = parseInt(row.getAttribute('data-index'));
        const desc = row.querySelector('.row-desc').value;
        const type = row.querySelector('.row-type').value;
        const rate = parseFloat(row.querySelector('.row-rate').value) || 0;
        const qty = parseFloat(row.querySelector('.row-qty').value) || 0;
        
        activeInvoiceItems[index] = {
            description: desc,
            type: type,
            price: rate,
            quantity: qty,
            total: rate * qty
        };
        
        row.querySelector('.row-total').textContent = formatCurrency(rate * qty);
        calculateInvoiceTotals();
    });

    DOM.invoiceItemsWrapper.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('.btn-delete-row');
        if (!deleteBtn) return;
        
        const row = deleteBtn.closest('.invoice-item-row');
        const index = parseInt(row.getAttribute('data-index'));
        
        activeInvoiceItems.splice(index, 1);
        renderInvoiceItemRows();
        calculateInvoiceTotals();
    });

    DOM.discountInput.addEventListener('input', calculateInvoiceTotals);
    DOM.advanceInput.addEventListener('input', calculateInvoiceTotals);

    DOM.btnSaveInvoice.addEventListener('click', (e) => {
        e.preventDefault();
        saveCurrentInvoice(false);
    });

    DOM.btnSavePrintInvoice.addEventListener('click', (e) => {
        e.preventDefault();
        saveCurrentInvoice(true);
    });

    DOM.orderSearch.addEventListener('input', (e) => {
        renderStitchingBoard(e.target.value);
    });

    // Kanban movements
    const moveCardHandler = (e) => {
        const id = e.target.getAttribute('data-id');
        if (!id) return;
        
        const invoices = getInvoices();
        const inv = invoices.find(i => i.id === id);
        if (!inv) return;
        
        if (e.target.classList.contains('btn-card-view')) {
            renderPrintInvoice(inv);
            DOM.modalInvoicePrint.classList.add('active');
            return;
        }
        
        if (e.target.classList.contains('btn-card-move-forward')) {
            const stages = ["Pending", "Cutting", "Stitching", "Trial", "Ready", "Delivered"];
            const currentIdx = stages.indexOf(inv.orderStatus);
            
            if (currentIdx < stages.length - 1) {
                const nextStage = stages[currentIdx + 1];
                
                if (nextStage === 'Delivered') {
                    if (inv.balanceDue > 0) {
                        const confirmPayment = confirm(`Invoice ${id} has a pending balance of ${formatCurrency(inv.balanceDue)}. Mark invoice as fully PAID and deliver order?`);
                        if (confirmPayment) {
                            inv.advancePaid = inv.grandTotal;
                            inv.balanceDue = 0;
                            inv.paymentStatus = 'Paid';
                        } else {
                            const confirmDeliveryOnly = confirm(`Deliver order with remaining balance pending?`);
                            if (!confirmDeliveryOnly) return;
                        }
                    }
                }
                
                inv.orderStatus = nextStage;
                saveInvoice(inv);
                renderStitchingBoard(DOM.orderSearch.value);
            }
        }
        
        if (e.target.classList.contains('btn-card-move-back')) {
            const stages = ["Pending", "Cutting", "Stitching", "Trial", "Ready"];
            const currentIdx = stages.indexOf(inv.orderStatus);
            if (currentIdx > 0) {
                inv.orderStatus = stages[currentIdx - 1];
                saveInvoice(inv);
                renderStitchingBoard(DOM.orderSearch.value);
            }
        }
    };

    DOM.lists.Pending.addEventListener('click', moveCardHandler);
    DOM.lists.Cutting.addEventListener('click', moveCardHandler);
    DOM.lists.Stitching.addEventListener('click', moveCardHandler);
    DOM.lists.Trial.addEventListener('click', moveCardHandler);
    DOM.lists.Ready.addEventListener('click', moveCardHandler);

    DOM.customerSearch.addEventListener('input', (e) => {
        renderCustomersDirectory(e.target.value);
    });

    // Customer Measurements Editor Drawer
    DOM.customersTableTbody.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.btn-edit-measurements');
        if (!editBtn) return;
        
        const phone = editBtn.getAttribute('data-phone');
        const cust = getCustomer(phone);
        
        if (cust) {
            DOM.modalMeasCustomerTitle.textContent = `${cust.name}'s Tailoring Ledger`;
            DOM.modalMeasCustomerPhone.value = cust.phone;
            
            const m = cust.measurements || {};
            document.getElementById('m-meas-chest').value = m.chest || '';
            document.getElementById('m-meas-waist').value = m.waist || '';
            document.getElementById('m-meas-hips').value = m.hips || '';
            document.getElementById('m-meas-shoulder').value = m.shoulder || '';
            document.getElementById('m-meas-sleeve-length').value = m.sleeveLength || '';
            document.getElementById('m-meas-sleeve-round').value = m.sleeveRound || '';
            document.getElementById('m-meas-front-neck').value = m.frontNeck || '';
            document.getElementById('m-meas-back-neck').value = m.backNeck || '';
            document.getElementById('m-meas-len-kurti').value = m.lengthKurti || '';
            document.getElementById('m-meas-len-pants').value = m.lengthPants || '';
            
            DOM.modalMeasurement.classList.add('active');
        }
    });

    const closeMeasModal = () => DOM.modalMeasurement.classList.remove('active');
    DOM.btnCloseMeasurementModal.addEventListener('click', closeMeasModal);
    DOM.btnCloseMeasurementModalSec.addEventListener('click', closeMeasModal);

    DOM.btnSaveMeasurementModal.addEventListener('click', () => {
        const phone = DOM.modalMeasCustomerPhone.value;
        const cust = getCustomer(phone);
        
        if (cust) {
            cust.measurements = {
                chest: document.getElementById('m-meas-chest').value,
                waist: document.getElementById('m-meas-waist').value,
                hips: document.getElementById('m-meas-hips').value,
                shoulder: document.getElementById('m-meas-shoulder').value,
                sleeveLength: document.getElementById('m-meas-sleeve-length').value,
                sleeveRound: document.getElementById('m-meas-sleeve-round').value,
                frontNeck: document.getElementById('m-meas-front-neck').value,
                backNeck: document.getElementById('m-meas-back-neck').value,
                lengthKurti: document.getElementById('m-meas-len-kurti').value,
                lengthPants: document.getElementById('m-meas-len-pants').value
            };
            saveCustomer(cust);
            closeMeasModal();
            renderCustomersDirectory(DOM.customerSearch.value);
        }
    });

    DOM.catalogSearch.addEventListener('input', (e) => {
        renderCatalog(e.target.value);
    });

    DOM.catalogForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = DOM.catalogItemId.value || `cat-${Date.now()}`;
        const item = {
            id: id,
            name: DOM.catalogItemName.value.trim(),
            category: DOM.catalogCategory.value,
            price: parseFloat(DOM.catalogPrice.value) || 0
        };
        
        saveCatalogItem(item);
        DOM.catalogForm.reset();
        DOM.catalogItemId.value = '';
        DOM.btnCancelCatalogEdit.style.display = 'none';
        document.getElementById('btn-save-catalog-item').textContent = 'Save Catalog Item';
        renderCatalog(DOM.catalogSearch.value);
    });

    DOM.catalogTableTbody.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-delete-catalog')) {
            const id = e.target.getAttribute('data-id');
            if (confirm('Are you sure you want to delete this item?')) {
                deleteCatalogItem(id);
                renderCatalog(DOM.catalogSearch.value);
            }
        }
        
        if (e.target.classList.contains('btn-edit-catalog')) {
            const id = e.target.getAttribute('data-id');
            const catalog = getCatalog();
            const item = catalog.find(i => i.id === id);
            
            if (item) {
                DOM.catalogItemId.value = item.id;
                DOM.catalogItemName.value = item.name;
                DOM.catalogCategory.value = item.category;
                DOM.catalogPrice.value = item.price;
                
                DOM.btnCancelCatalogEdit.style.display = 'inline-flex';
                document.getElementById('btn-save-catalog-item').textContent = 'Update Item';
                DOM.catalogItemName.focus();
            }
        }
    });

    DOM.btnCancelCatalogEdit.addEventListener('click', () => {
        DOM.catalogForm.reset();
        DOM.catalogItemId.value = '';
        DOM.btnCancelCatalogEdit.style.display = 'none';
        document.getElementById('btn-save-catalog-item').textContent = 'Save Catalog Item';
    });

    DOM.settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const settings = {
            storeName: DOM.setStoreName.value.trim(),
            storeSub: DOM.setStoreSub.value.trim(),
            tagline: DOM.setTagline ? DOM.setTagline.value.trim() : "",
            instagram: DOM.setInstagram ? DOM.setInstagram.value.trim() : "",
            website: DOM.setWebsite ? DOM.setWebsite.value.trim() : "",
            phone: DOM.setPhone.value.trim(),
            email: DOM.setEmail.value.trim(),
            address: DOM.setAddress.value.trim(),
            currency: DOM.setCurrency.value.trim(),
            gstPercentage: parseFloat(DOM.setGst.value) || 0,
            terms: DOM.setTerms.value.split('\n').map(l => l.trim()).filter(l => l !== '')
        };
        
        saveSettings(settings);
        
        const brandTitleEl = document.querySelector('.brand-title');
        if (brandTitleEl) {
            brandTitleEl.textContent = settings.storeName.split(' ')[0] || "Sutra";
        }
        const brandSubEl = document.querySelector('.brand-subtitle');
        if (brandSubEl) {
            brandSubEl.textContent = settings.storeSub || "By Suchi";
        }
        
        alert("Boutique Settings updated successfully!");
        renderSettings();
    });

    DOM.btnExportBackup.addEventListener('click', () => {
        const json = exportDataJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `sutra_backup_${new Date().toISOString().slice(0,10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    DOM.btnTriggerImport.addEventListener('click', () => {
        DOM.importFile.click();
    });

    DOM.importFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (evt) => {
            const success = importDataJSON(evt.target.result);
            if (success) {
                alert("Database backup restored successfully! System reloading...");
                window.location.reload();
            } else {
                alert("Failed to restore backup. Check file structure integrity.");
            }
        };
        reader.readAsText(file);
    });

    DOM.btnResetDb.addEventListener('click', () => {
        if (confirm("Are you sure you want to reset the database? This will replace your current data with the default demo templates (Aaradhya, Meera, Priya etc.).")) {
            localStorage.removeItem(STORE_KEYS.SETTINGS);
            localStorage.removeItem(STORE_KEYS.CATALOG);
            localStorage.removeItem(STORE_KEYS.CUSTOMERS);
            localStorage.removeItem(STORE_KEYS.INVOICES);
            initDB();
            alert("Database reset to demo defaults! Page reloading...");
            window.location.reload();
        }
    });


    
    // Pending Dues card click
    const duesCard = DOM.kpiDues.closest('.kpi-card');
    if (duesCard) {
        duesCard.style.cursor = 'pointer';
        duesCard.addEventListener('click', () => {
            renderPendingDuesModal();
            DOM.modalPendingDues.classList.add('active');
        });
    }
    
    DOM.btnCloseDuesModal.addEventListener('click', () => {
        DOM.modalPendingDues.classList.remove('active');
    });
    
    DOM.duesModalTbody.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.btn-view-due-bill');
        if (!viewBtn) return;
        const id = viewBtn.getAttribute('data-id');
        const invoices = getInvoices();
        const inv = invoices.find(i => i.id === id);
        if (inv) {
            renderPrintInvoice(inv);
            DOM.modalPendingDues.classList.remove('active');
            DOM.modalInvoicePrint.classList.add('active');
        }
    });

    // History tab listeners
    DOM.historyDuesSearch.addEventListener('input', () => {
        renderHistoryDues(DOM.historyDuesSearch.value);
    });
    DOM.historyStartDate.addEventListener('change', renderHistorySales);
    DOM.historyEndDate.addEventListener('change', renderHistorySales);
    
    // View bill click delegation inside History tables
    DOM.historyDuesTbody.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.btn-view-due-bill');
        if (!viewBtn) return;
        const id = viewBtn.getAttribute('data-id');
        const invoices = getInvoices();
        const inv = invoices.find(i => i.id === id);
        if (inv) {
            renderPrintInvoice(inv);
            DOM.modalInvoicePrint.classList.add('active');
        }
    });

    DOM.historySalesTbody.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.btn-view-sales-bill');
        if (!viewBtn) return;
        const id = viewBtn.getAttribute('data-id');
        const invoices = getInvoices();
        const inv = invoices.find(i => i.id === id);
        if (inv) {
            renderPrintInvoice(inv);
            DOM.modalInvoicePrint.classList.add('active');
        }
    });

    // Export Statement event listeners
    DOM.btnExportStatement.addEventListener('click', () => {
        renderPrintStatement();
        DOM.modalStatementPrint.classList.add('active');
    });

    DOM.btnPrintStatementAction.addEventListener('click', () => {
        window.print();
    });

    DOM.btnEnableSync.addEventListener('click', () => {
        const id = DOM.syncBoutiqueId.value.trim();
        const pin = DOM.syncPasscode.value.trim();
        const url = DOM.syncCustomUrl ? DOM.syncCustomUrl.value.trim() : "";
        if (!id || !pin) {
            alert("Please enter a Boutique Account ID and a Security PIN.");
            return;
        }
        enableSyncInApp(id, pin, url, true);
    });

    DOM.btnDisableSync.addEventListener('click', () => {
        if (confirm("Are you sure you want to disable Cloud Sync? This device will stop syncing with other devices.")) {
            disableSyncInApp();
        }
    });
}

function resetBillingForm() {
    DOM.billPhone.value = '';
    DOM.billName.value = '';
    DOM.billEmail.value = '';
    DOM.billAddress.value = '';
    
    const today = new Date();
    const formattedToday = today.toISOString().slice(0, 10);
    
    const delivery = new Date();
    delivery.setDate(today.getDate() + 7);
    const formattedDelivery = delivery.toISOString().slice(0, 10);
    
    DOM.billDeliveryDate.value = formattedDelivery;
    DOM.billNotes.value = '';
    
    DOM.measChest.value = '';
    DOM.measWaist.value = '';
    DOM.measHips.value = '';
    DOM.measShoulder.value = '';
    DOM.measSleeveLength.value = '';
    DOM.measSleeveRound.value = '';
    DOM.measFrontNeck.value = '';
    DOM.measBackNeck.value = '';
    DOM.measLenKurti.value = '';
    DOM.measLenPants.value = '';
    
    DOM.invoiceNumberDisplay.textContent = generateNextInvoiceNumber();
    
    activeInvoiceItems = [];
    addInvoiceItemRow("Designer Blouse Stitching", "service", 1800, 1);
    
    DOM.discountInput.value = 0;
    DOM.advanceInput.value = 0;
    DOM.payMethodSelect.value = 'UPI';
    DOM.orderStatusSelect.value = 'Pending';
    
    calculateInvoiceTotals();
}

function addInvoiceItemRow(description = "", type = "service", price = 0, quantity = 1) {
    activeInvoiceItems.push({
        description,
        type,
        price,
        quantity,
        total: price * quantity
    });
    renderInvoiceItemRows();
    calculateInvoiceTotals();
}

function renderInvoiceItemRows() {
    DOM.invoiceItemsWrapper.innerHTML = '';
    
    if (activeInvoiceItems.length === 0) {
        DOM.invoiceItemsWrapper.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--color-text-muted); font-style: italic;">No items added yet. Click 'Add Custom Row' or 'Add from Catalog'.</div>`;
        return;
    }
    
    activeInvoiceItems.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = 'invoice-item-row';
        row.setAttribute('data-index', index);
        
        row.innerHTML = `
            <input type="text" class="form-control row-desc" value="${item.description}" placeholder="Garment description..." required style="padding: 8px;">
            <select class="form-control row-type" style="padding: 8px;">
                <option value="service" ${item.type === 'service' ? 'selected' : ''}>Service</option>
                <option value="product" ${item.type === 'product' ? 'selected' : ''}>Product</option>
            </select>
            <input type="number" class="form-control row-rate" value="${item.price}" placeholder="0" min="0" required style="padding: 8px; text-align: right;">
            <input type="number" class="form-control row-qty" value="${item.quantity}" placeholder="1" min="1" required style="padding: 8px; text-align: center;">
            <span class="row-total" style="display: flex; align-items: center; justify-content: flex-end; padding-right: 10px; font-weight: 600; font-size: 0.9rem; min-width: 80px;">${formatCurrency(item.total)}</span>
            <button class="btn btn-secondary btn-danger btn-delete-row" style="padding: 8px 12px; border-radius: 6px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
        `;
        DOM.invoiceItemsWrapper.appendChild(row);
    });
}

function calculateInvoiceTotals() {
    const settings = getSettings();
    
    let subtotal = 0;
    activeInvoiceItems.forEach(item => {
        subtotal += item.total;
    });
    
    const discount = parseFloat(DOM.discountInput.value) || 0;
    const taxableSubtotal = Math.max(0, subtotal - discount);
    
    const taxRate = settings.gstPercentage;
    const taxAmount = (taxableSubtotal * taxRate) / 100;
    const grandTotal = taxableSubtotal + taxAmount;
    
    const advancePaid = parseFloat(DOM.advanceInput.value) || 0;
    const balanceDue = Math.max(0, grandTotal - advancePaid);
    
    DOM.subtotalDisplay.textContent = formatCurrency(subtotal);
    DOM.taxRateDisplay.textContent = taxRate;
    DOM.taxAmountDisplay.textContent = formatCurrency(taxAmount);
    DOM.grandTotalDisplay.textContent = formatCurrency(grandTotal);
    DOM.balanceDisplay.textContent = formatCurrency(balanceDue);
}

function saveCurrentInvoice(triggerPrint = false) {
    const phone = DOM.billPhone.value.trim();
    const name = DOM.billName.value.trim();
    
    if (!phone || !name) {
        alert("Mobile number and customer name are mandatory!");
        DOM.billPhone.focus();
        return;
    }
    
    if (activeInvoiceItems.length === 0) {
        alert("Invoice must contain at least one item!");
        return;
    }
    
    const validItems = [];
    let itemsComplete = true;
    
    document.querySelectorAll('.invoice-item-row').forEach(row => {
        const desc = row.querySelector('.row-desc').value.trim();
        const type = row.querySelector('.row-type').value;
        const rate = parseFloat(row.querySelector('.row-rate').value) || 0;
        const qty = parseFloat(row.querySelector('.row-qty').value) || 0;
        
        if (!desc) {
            itemsComplete = false;
        }
        validItems.push({
            description: desc,
            type,
            price: rate,
            quantity: qty,
            total: rate * qty
        });
    });
    
    if (!itemsComplete) {
        alert("Please provide descriptions for all line items!");
        return;
    }
    
    const settings = getSettings();
    const subtotal = validItems.reduce((acc, curr) => acc + curr.total, 0);
    const discount = parseFloat(DOM.discountInput.value) || 0;
    const tax = ((subtotal - discount) * settings.gstPercentage) / 100;
    const grandTotal = Math.max(0, subtotal - discount) + tax;
    const advancePaid = parseFloat(DOM.advanceInput.value) || 0;
    const balanceDue = Math.max(0, grandTotal - advancePaid);
    
    let paymentStatus = 'Unpaid';
    if (balanceDue <= 0) {
        paymentStatus = 'Paid';
    } else if (advancePaid > 0) {
        paymentStatus = 'Partial';
    }
    
    const measurements = {
        chest: DOM.measChest.value.trim(),
        waist: DOM.measWaist.value.trim(),
        hips: DOM.measHips.value.trim(),
        shoulder: DOM.measShoulder.value.trim(),
        sleeveLength: DOM.measSleeveLength.value.trim(),
        sleeveRound: DOM.measSleeveRound.value.trim(),
        frontNeck: DOM.measFrontNeck.value.trim(),
        backNeck: DOM.measBackNeck.value.trim(),
        lengthKurti: DOM.measLenKurti.value.trim(),
        lengthPants: DOM.measLenPants.value.trim()
    };
    
    const invoiceId = DOM.invoiceNumberDisplay.textContent;
    const invoice = {
        id: invoiceId,
        date: new Date().toISOString().slice(0, 10),
        customerName: name,
        customerPhone: phone,
        customerEmail: DOM.billEmail.value.trim(),
        customerAddress: DOM.billAddress.value.trim(),
        deliveryDate: DOM.billDeliveryDate.value,
        items: validItems,
        measurements,
        subtotal,
        discount,
        tax,
        grandTotal,
        advancePaid,
        balanceDue,
        paymentMethod: DOM.payMethodSelect.value,
        paymentStatus,
        orderStatus: DOM.orderStatusSelect.value,
        notes: DOM.billNotes.value.trim()
    };
    
    saveInvoice(invoice);
    
    alert(`Invoice ${invoiceId} saved successfully!`);
    resetBillingForm();
    
    if (triggerPrint) {
        renderPrintInvoice(invoice);
        DOM.modalInvoicePrint.classList.add('active');
    } else {
        switchTab('dashboard-tab');
    }
}

function renderPendingDuesModal() {
    const invoices = getInvoices();
    const duesInvoices = invoices.filter(inv => (parseFloat(inv.balanceDue) || 0) > 0);
    
    DOM.duesModalTbody.innerHTML = '';
    
    if (duesInvoices.length === 0) {
        DOM.duesModalTbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--color-text-muted); padding: 20px; font-style: italic;">No outstanding dues! All invoices are fully paid.</td></tr>`;
        return;
    }
    
    duesInvoices.forEach(inv => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 600; color: var(--color-primary-dark);">${inv.id}</td>
            <td style="font-weight: 500;">${inv.customerName}</td>
            <td>${inv.customerPhone}</td>
            <td>${inv.deliveryDate || 'N/A'}</td>
            <td style="text-align: right; font-weight: 500;">${formatCurrency(inv.grandTotal)}</td>
            <td style="text-align: right; color: var(--color-success);">${formatCurrency(inv.advancePaid)}</td>
            <td style="text-align: right; font-weight: 700; color: var(--color-danger);">${formatCurrency(inv.balanceDue)}</td>
            <td style="text-align: center;">
                <button class="btn btn-secondary btn-light btn-view-due-bill" data-id="${inv.id}" style="padding: 4px 10px; font-size: 0.75rem; border-radius: 4px;">View Bill</button>
            </td>
        `;
        DOM.duesModalTbody.appendChild(tr);
    });
}

function initHistoryTab() {
    if (!DOM.historyStartDate.value) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        DOM.historyStartDate.value = thirtyDaysAgo.toISOString().slice(0, 10);
    }
    if (!DOM.historyEndDate.value) {
        DOM.historyEndDate.value = new Date().toISOString().slice(0, 10);
    }
    DOM.historyDuesSearch.value = '';
    renderHistoryDues();
    renderHistorySales();
}

function renderHistoryDues(searchQuery = '') {
    const invoices = getInvoices();
    const duesByCustomer = {};
    
    invoices.forEach(inv => {
        const balance = parseFloat(inv.balanceDue) || 0;
        if (balance <= 0) return;
        
        const phone = inv.customerPhone;
        if (!duesByCustomer[phone]) {
            duesByCustomer[phone] = {
                name: inv.customerName,
                phone: phone,
                totalGrand: 0,
                totalPaid: 0,
                totalDue: 0,
                bills: []
            };
        }
        
        duesByCustomer[phone].totalGrand += (parseFloat(inv.grandTotal) || 0);
        duesByCustomer[phone].totalPaid += (parseFloat(inv.advancePaid) || 0);
        duesByCustomer[phone].totalDue += balance;
        duesByCustomer[phone].bills.push(inv);
    });
    
    DOM.historyDuesTbody.innerHTML = '';
    let customersList = Object.values(duesByCustomer);
    
    if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        customersList = customersList.filter(c => 
            c.name.toLowerCase().includes(q) || 
            c.phone.includes(q)
        );
    }
    
    if (customersList.length === 0) {
        DOM.historyDuesTbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--color-text-muted); padding: 20px; font-style: italic;">No outstanding customer balances found.</td></tr>`;
        return;
    }
    
    customersList.forEach(cust => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 600; color: var(--color-primary-dark);">${cust.name}</td>
            <td>${cust.phone}</td>
            <td style="text-align: right; font-weight: 700; color: var(--color-danger);">${formatCurrency(cust.totalDue)}</td>
            <td style="text-align: center;">
                <div style="display: flex; gap: 4px; justify-content: center; flex-wrap: wrap;">
                    ${cust.bills.map(b => `<button class="btn btn-secondary btn-light btn-view-due-bill" data-id="${b.id}" style="padding: 4px 8px; font-size: 0.7rem; border-radius: 4px;" title="View Bill ${b.id}">View ${b.id.split('-')[1] || b.id}</button>`).join('')}
                </div>
            </td>
        `;
        DOM.historyDuesTbody.appendChild(tr);
    });
}

function renderHistorySales() {
    const invoices = getInvoices();
    const startStr = DOM.historyStartDate.value;
    const endStr = DOM.historyEndDate.value;
    
    DOM.historySalesTbody.innerHTML = '';
    
    if (!startStr || !endStr) {
        DOM.historySalesCount.textContent = 'Sales Count: 0';
        DOM.historySalesTotal.textContent = `Total Sales: ${formatCurrency(0)}`;
        DOM.historySalesTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 20px; font-style: italic;">Please select a valid date range.</td></tr>`;
        return;
    }
    
    const startParts = startStr.split('-');
    const start = new Date(startParts[0], startParts[1] - 1, startParts[2]);
    start.setHours(0,0,0,0);
    
    const endParts = endStr.split('-');
    const end = new Date(endParts[0], endParts[1] - 1, endParts[2]);
    end.setHours(23,59,59,999);
    
    const matchingInvoices = invoices.filter(inv => {
        const invDate = parseLocalDate(inv.date);
        if (isNaN(invDate.getTime())) return false;
        return invDate >= start && invDate <= end;
    });
    
    let salesSum = 0;
    matchingInvoices.forEach(inv => {
        salesSum += (parseFloat(inv.grandTotal) || 0);
    });
    
    DOM.historySalesCount.textContent = `Sales Count: ${matchingInvoices.length}`;
    DOM.historySalesTotal.textContent = `Total Sales: ${formatCurrency(salesSum)}`;
    
    if (matchingInvoices.length === 0) {
        DOM.historySalesTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 20px; font-style: italic;">No sales found for the selected date range.</td></tr>`;
        return;
    }
    
    matchingInvoices.forEach(inv => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 600; color: var(--color-primary-dark);">${inv.id}</td>
            <td style="font-weight: 500;">${inv.customerName}</td>
            <td>${inv.date}</td>
            <td style="text-align: right; font-weight: 500;">${formatCurrency(inv.grandTotal)}</td>
            <td style="text-align: right; font-weight: 700; color: var(--color-danger);">${formatCurrency(inv.balanceDue)}</td>
            <td style="text-align: center;">
                <button class="btn btn-secondary btn-light btn-view-sales-bill" data-id="${inv.id}" style="padding: 4px 10px; font-size: 0.75rem; border-radius: 4px;">View Bill</button>
            </td>
        `;
        DOM.historySalesTbody.appendChild(tr);
    });
}

function parseLocalDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return new Date(NaN);
    const parts = dateStr.slice(0, 10).split('-');
    if (parts.length !== 3) return new Date(NaN);
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    return new Date(y, m, d);
}

function renderPrintStatement() {
    const invoices = getInvoices();
    const startStr = DOM.historyStartDate.value;
    const endStr = DOM.historyEndDate.value;
    const settings = getSettings();
    
    if (!startStr || !endStr) return;
    
    const startParts = startStr.split('-');
    const start = new Date(startParts[0], startParts[1] - 1, startParts[2]);
    start.setHours(0,0,0,0);
    
    const endParts = endStr.split('-');
    const end = new Date(endParts[0], endParts[1] - 1, endParts[2]);
    end.setHours(23,59,59,999);
    
    const matchingInvoices = invoices.filter(inv => {
        const invDate = parseLocalDate(inv.date);
        if (isNaN(invDate.getTime())) return false;
        return invDate >= start && invDate <= end;
    });
    
    let totalSales = 0;
    let totalPaid = 0;
    let totalDues = 0;
    matchingInvoices.forEach(inv => {
        totalSales += (parseFloat(inv.grandTotal) || 0);
        totalPaid += (parseFloat(inv.advancePaid) || 0);
        totalDues += (parseFloat(inv.balanceDue) || 0);
    });
    
    DOM.printableStatementContent.innerHTML = `
        <div style="font-family: 'Outfit', sans-serif; color: #333; padding: 20px; line-height: 1.5;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px;">
                <div>
                    <img src="logo.jpg" alt="Sutra Logo" style="height: 60px; width: auto; object-fit: contain; margin-bottom: 5px;">
                    <p style="margin: 5px 0 0 0; font-size: 0.85rem; color: #555;">${settings.address.replace(/\n/g, '<br>')}</p>
                    <p style="margin: 2px 0 0 0; font-size: 0.85rem; color: #555;">Tel: ${settings.phone} | Email: ${settings.email}</p>
                </div>
                <div style="text-align: right;">
                    <h2 style="font-size: 1.5rem; color: #333; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 2px; font-weight: 600;">Account Statement</h2>
                    <p style="margin: 0; font-size: 0.85rem; color: #555;"><strong>Statement Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
                    <p style="margin: 3px 0 0 0; font-size: 0.85rem; color: #555;"><strong>Period:</strong> ${start.toLocaleDateString('en-IN')} to ${end.toLocaleDateString('en-IN')}</p>
                </div>
            </div>
            
            <div style="display: flex; gap: 15px; margin-bottom: 40px;">
                <div style="flex: 1; border: 1px solid #ddd; padding: 15px; border-radius: 6px; background-color: #fcfcfc;">
                    <span style="font-size: 0.75rem; text-transform: uppercase; color: #666; font-weight: 600; display: block; margin-bottom: 5px;">Total Sales / Invoices</span>
                    <strong style="font-size: 1.4rem; color: #333;">${matchingInvoices.length}</strong>
                </div>
                <div style="flex: 1.5; border: 1px solid #ddd; padding: 15px; border-radius: 6px; background-color: #fcfcfc;">
                    <span style="font-size: 0.75rem; text-transform: uppercase; color: #666; font-weight: 600; display: block; margin-bottom: 5px;">Total Bill Value</span>
                    <strong style="font-size: 1.4rem; color: #a1824a;">${formatCurrency(totalSales)}</strong>
                </div>
                <div style="flex: 1.5; border: 1px solid #ddd; padding: 15px; border-radius: 6px; background-color: #fcfcfc;">
                    <span style="font-size: 0.75rem; text-transform: uppercase; color: #666; font-weight: 600; display: block; margin-bottom: 5px;">Advances Received</span>
                    <strong style="font-size: 1.4rem; color: #2e7d32;">${formatCurrency(totalPaid)}</strong>
                </div>
                <div style="flex: 1.5; border: 1px solid #ddd; padding: 15px; border-radius: 6px; background-color: #fcfcfc;">
                    <span style="font-size: 0.75rem; text-transform: uppercase; color: #666; font-weight: 600; display: block; margin-bottom: 5px;">Total Outstanding Dues</span>
                    <strong style="font-size: 1.4rem; color: #c62828;">${formatCurrency(totalDues)}</strong>
                </div>
            </div>

            <h3 style="font-size: 1.1rem; color: #333; font-family: 'Cinzel', serif; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px;">Transaction Ledger</h3>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 40px; font-size: 0.85rem;">
                <thead>
                    <tr style="background-color: #f9f9f9; border-top: 1px solid #eee; border-bottom: 2px solid #ccc;">
                        <th style="text-align: left; padding: 10px 8px; font-weight: 600; width: 12%;">Date</th>
                        <th style="text-align: left; padding: 10px 8px; font-weight: 600; width: 15%;">Invoice No</th>
                        <th style="text-align: left; padding: 10px 8px; font-weight: 600; width: 25%;">Customer Name</th>
                        <th style="text-align: left; padding: 10px 8px; font-weight: 600; width: 15%;">Phone</th>
                        <th style="text-align: right; padding: 10px 8px; font-weight: 600; width: 11%;">Bill Value</th>
                        <th style="text-align: right; padding: 10px 8px; font-weight: 600; width: 11%;">Paid</th>
                        <th style="text-align: right; padding: 10px 8px; font-weight: 600; width: 11%; color: #c62828;">Due</th>
                    </tr>
                </thead>
                <tbody>
                    ${matchingInvoices.map(inv => `
                        <tr style="border-bottom: 1px solid #eee;">
                            <td style="padding: 10px 8px;">${inv.date}</td>
                            <td style="padding: 10px 8px; font-weight: 600;">${inv.id}</td>
                            <td style="padding: 10px 8px; font-weight: 500;">${inv.customerName}</td>
                            <td style="padding: 10px 8px;">${inv.customerPhone}</td>
                            <td style="padding: 10px 8px; text-align: right; font-weight: 500;">${formatCurrency(inv.grandTotal)}</td>
                            <td style="padding: 10px 8px; text-align: right; color: #2e7d32;">${formatCurrency(inv.advancePaid)}</td>
                            <td style="padding: 10px 8px; text-align: right; font-weight: 600; color: ${parseFloat(inv.balanceDue) > 0 ? '#c62828' : '#333'}">${formatCurrency(inv.balanceDue)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div style="margin-top: 60px; display: flex; justify-content: space-between; align-items: flex-end;">
                <div style="font-size: 0.8rem; color: #777;">
                    <p style="margin: 0;">* This is a computer-generated account statement, no signature required.</p>
                    <p style="margin: 4px 0 0 0;">* Thank you for choosing ${settings.storeName} boutique services.</p>
                </div>
                <div style="text-align: center; border-top: 1px solid #333; padding-top: 5px; width: 180px;">
                    <span style="font-size: 0.85rem; font-weight: 600; color: #333;">Authorised Signatory</span>
                </div>
            </div>
        </div>
    `;
}
// =========================================================================
// 4. CLOUD SYNCHRONIZATION ENGINE (Firebase Real-Time DB)
// =========================================================================

function initCloudSync() {
    const savedConfig = JSON.parse(localStorage.getItem('sutra_sync_config'));
    if (savedConfig && savedConfig.enabled) {
        enableSyncInApp(savedConfig.boutiqueId, savedConfig.passcode, savedConfig.customUrl || "", false);
    }
}

function enableSyncInApp(boutiqueId, passcode, customUrl = "", showMessage = true) {
    if (!boutiqueId || !passcode) return;
    
    const sanitizedId = boutiqueId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const sanitizedPin = passcode.trim().replace(/[^a-z0-9]/gi, '');
    if (!sanitizedId || !sanitizedPin) return;
    
    syncKey = `${sanitizedId}_${sanitizedPin}`;
    const targetUrl = customUrl ? customUrl.trim() : "https://sutra-boutique-default-rtdb.firebaseio.com/";
    
    try {
        if (typeof firebase === 'undefined') {
            throw new Error("Firebase SDK not loaded. Please connect to the internet.");
        }
        
        // Force re-initialization if a different databaseURL is used
        if (firebase.apps.length > 0) {
            // Delete previous app to re-initialize with new URL config
            firebase.app().delete();
        }
        
        firebase.initializeApp({
            databaseURL: targetUrl
        });
        
        firebaseRef = firebase.database().ref(`/boutique_suites/${syncKey}`);
        isCloudSyncEnabled = true;
        
        DOM.syncStatusText.textContent = "Connected (Cloud Sync Active)";
        DOM.syncStatusText.style.color = "var(--color-success)";
        DOM.syncBoutiqueId.value = boutiqueId;
        DOM.syncPasscode.value = passcode;
        if (DOM.syncCustomUrl) DOM.syncCustomUrl.value = customUrl || "";
        DOM.btnEnableSync.style.display = "none";
        DOM.btnDisableSync.style.display = "block";
        
        localStorage.setItem('sutra_sync_config', JSON.stringify({
            enabled: true,
            boutiqueId,
            passcode,
            customUrl
        }));
        
        firebaseRef.once('value').then(snapshot => {
            const data = snapshot.val();
            if (!data) {
                pushLocalDataToCloud();
                if (showMessage) alert("Connected! Cloud database initialized with your local data.");
            } else {
                isUpdatingFromCloud = true;
                if (data.invoices) localStorage.setItem(STORE_KEYS.INVOICES, JSON.stringify(data.invoices));
                if (data.catalog) localStorage.setItem(STORE_KEYS.CATALOG, JSON.stringify(data.catalog));
                if (data.customers) localStorage.setItem(STORE_KEYS.CUSTOMERS, JSON.stringify(data.customers));
                if (data.settings) {
                    localStorage.setItem(STORE_KEYS.SETTINGS, JSON.stringify(data.settings));
                    
                    const brandTitleEl = document.querySelector('.brand-title');
                    if (brandTitleEl) brandTitleEl.textContent = data.settings.storeName.split(' ')[0] || "Sutra";
                    const brandSubEl = document.querySelector('.brand-subtitle');
                    if (brandSubEl) brandSubEl.textContent = data.settings.storeSub || "By Suchi";
                }
                isUpdatingFromCloud = false;
                
                renderDashboard();
                if (showMessage) alert("Connected! Retrieved older database records successfully.");
            }
            
            startCloudListeners();
        }).catch(err => {
            console.error("Firebase fetch failed:", err);
            isCloudSyncEnabled = false;
            if (showMessage) alert("Connection error: Make sure database rules allow public read/write.");
        });
        
    } catch (e) {
        console.error(e);
        isCloudSyncEnabled = false;
        if (showMessage) alert("Failed to initialize Cloud Sync. Make sure database URL is correct and you are online.");
    }
}

function disableSyncInApp() {
    isCloudSyncEnabled = false;
    if (firebaseRef) {
        firebaseRef.off();
    }
    firebaseRef = null;
    syncKey = "";
    
    localStorage.removeItem('sutra_sync_config');
    
    DOM.syncStatusText.textContent = "Offline Only (Local Storage)";
    DOM.syncStatusText.style.color = "var(--color-text-muted)";
    DOM.syncBoutiqueId.value = "";
    DOM.syncPasscode.value = "";
    if (DOM.syncCustomUrl) DOM.syncCustomUrl.value = "";
    DOM.btnEnableSync.style.display = "block";
    DOM.btnDisableSync.style.display = "none";
    
    alert("Cloud Sync disabled. Your data is now saved strictly on this local device.");
}

function startCloudListeners() {
    if (!isCloudSyncEnabled || !firebaseRef) return;
    
    firebaseRef.on('value', snapshot => {
        if (isUpdatingFromCloud) return;
        const data = snapshot.val();
        if (!data) return;
        
        isUpdatingFromCloud = true;
        
        if (data.invoices) localStorage.setItem(STORE_KEYS.INVOICES, JSON.stringify(data.invoices));
        if (data.catalog) localStorage.setItem(STORE_KEYS.CATALOG, JSON.stringify(data.catalog));
        if (data.customers) localStorage.setItem(STORE_KEYS.CUSTOMERS, JSON.stringify(data.customers));
        if (data.settings) localStorage.setItem(STORE_KEYS.SETTINGS, JSON.stringify(data.settings));
        
        isUpdatingFromCloud = false;
        
        const activeTab = document.querySelector('.menu-link.active');
        if (activeTab) {
            const tabId = activeTab.getAttribute('data-tab');
            if (tabId === 'dashboard-tab') renderDashboard();
            else if (tabId === 'orders-tab') renderStitchingBoard(DOM.orderSearch.value);
            else if (tabId === 'customers-tab') renderCustomersDirectory(DOM.customerSearch.value);
            else if (tabId === 'catalog-tab') renderCatalog(DOM.catalogSearch.value);
            else if (tabId === 'settings-tab') renderSettings();
            else if (tabId === 'history-tab') {
                renderHistoryDues(DOM.historyDuesSearch.value);
                renderHistorySales();
            }
        } else {
            renderDashboard();
        }
    });
}

function pushLocalDataToCloud() {
    if (!isCloudSyncEnabled || !firebaseRef) return;
    
    const invoices = getInvoices();
    const catalog = getCatalog();
    const settings = getSettings();
    const customers = getCustomers();
    
    isUpdatingFromCloud = true;
    firebaseRef.set({
        invoices,
        catalog,
        settings,
        customers
    }).then(() => {
        isUpdatingFromCloud = false;
    }).catch(err => {
        isUpdatingFromCloud = false;
        console.error("Cloud push failed:", err);
    });
}

function checkAndSyncCloud() {
    if (isCloudSyncEnabled && !isUpdatingFromCloud) {
        pushLocalDataToCloud();
    }
}
