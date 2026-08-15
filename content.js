// --- Constants & Config ---
const BASE_URL = "https://taktik.parsiga.com/";
const URL_TICKET_DETAILS = "support/tickets.details";
const URL_TICKETS = "support/tickets";
const URL_ORDERS = "deposits/orders";
const URL_DEPOSITS = "deposits/deposits";
const URL_WITHDRAWS = "withdraws/withdraws";
const URL_ADMIN_TRANS = "users/transactions";
const URL_PROFILE = "users/users.profile";
const URL_USER_TRANS = "users/transactions";
const URL_BETS = "bets/slips";

const COPY_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

const ICONS = {
    financial: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>',
    userTrans: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>',
    bets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path></svg>',
    tickets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
    orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path></svg>',
    deposits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>',
    withdraws: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>',
    admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>'
};

// --- Utility: Robust Copy to Clipboard ---
async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {}
    }
    
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        document.execCommand('copy');
        textArea.remove();
        return true;
    } catch (err) {
        textArea.remove();
        return false;
    }
}

// --- Logic: Shift Times & Admin Transactions ---
function getAdminTransactionsURL(userId = null) {
    const now = new Date();
    // Adjust for 30 minutes panel offset (Panel is 30 mins ahead of user's system clock)
    const adjustedNow = new Date(now.getTime() + 30 * 60000);

    const pad = (n) => n.toString().padStart(2, '0');
    const formatDate = (date, time) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${time}`;

    let timeFrom, timeTo;
    const currentMinutes = adjustedNow.getHours() * 60 + adjustedNow.getMinutes();
    const M0030 = 30;
    const M0830 = 8 * 60 + 30;
    const M1630 = 16 * 60 + 30;

    if (currentMinutes >= M1630) {
        // Evening Shift: 16:30 (Today) - 00:30 (Tomorrow)
        const tomorrow = new Date(adjustedNow);
        tomorrow.setDate(adjustedNow.getDate() + 1);
        timeFrom = formatDate(adjustedNow, "16:30");
        timeTo = formatDate(tomorrow, "00:30");
    } else if (currentMinutes < M0030) {
        // Evening Shift (After midnight): 16:30 (Yesterday) - 00:30 (Today)
        const yesterday = new Date(adjustedNow);
        yesterday.setDate(adjustedNow.getDate() - 1);
        timeFrom = formatDate(yesterday, "16:30");
        timeTo = formatDate(adjustedNow, "00:30");
    } else if (currentMinutes >= M0030 && currentMinutes < M0830) {
        // Night/Morning Shift: 00:30 (Today) - 08:30 (Today)
        timeFrom = formatDate(adjustedNow, "00:30");
        timeTo = formatDate(adjustedNow, "08:30");
    } else {
        // Day Shift: 08:30 (Today) - 16:30 (Today)
        timeFrom = formatDate(adjustedNow, "08:30");
        timeTo = formatDate(adjustedNow, "16:30");
    }

    const params = {
        type: "admin",
        time_from: timeFrom,
        time_to: timeTo,
        admin: "67"
    };

    if (userId) {
        params.user = userId;
    }

    const base64Params = btoa(JSON.stringify(params));
    return `${BASE_URL}?${URL_ADMIN_TRANS}&${base64Params}`;
}

// --- Data Formatting: Card Numbers ---
function handleCardNumbers() {
    const isTargetPage = window.location.href.includes(URL_DEPOSITS) || 
                         window.location.href.includes(URL_WITHDRAWS);
    if (!isTargetPage) return;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    const nodesToReplace = [];

    let node;
    while (node = walker.nextNode()) {
        const rawText = node.textContent;
        const cleanText = rawText.replace(/\s/g, '').replace(/[\u200B-\u200D\uFEFF]/g, '');
        
        if (/^\d{16}$/.test(cleanText)) {
            if (node.parentElement && (node.parentElement.classList.contains('parsiga-formatted-card') || node.parentElement.closest('.parsiga-card-container'))) continue;
            nodesToReplace.push({ node, cleanText });
        }
    }

    nodesToReplace.forEach(({ node, cleanText }) => {
        const formatted = cleanText.replace(/(\d{4})(\d{4})(\d{4})(\d{4})/, '$1-$2-$3-$4');
        const container = document.createElement('span');
        container.className = 'parsiga-card-container';
        
        const cardSpan = document.createElement('span');
        cardSpan.className = 'parsiga-formatted-card';
        cardSpan.textContent = formatted;

        const copyBtn = document.createElement('button');
        copyBtn.className = 'parsiga-copy-btn';
        copyBtn.innerHTML = COPY_SVG;

        copyBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            copyToClipboard(formatted).then(() => {
                const oldHTML = copyBtn.innerHTML;
                copyBtn.innerHTML = CHECK_SVG;
                setTimeout(() => { copyBtn.innerHTML = oldHTML; }, 1500);
            });
        };

        container.appendChild(cardSpan);
        container.appendChild(copyBtn);
        if (node.parentNode) node.parentNode.replaceChild(container, node);
    });
}

// --- Data Formatting: Order Rows ---
function handleOrderRows() {
    if (!window.location.href.includes(URL_ORDERS)) return;

    const rows = document.querySelectorAll('tr');
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length >= 6) {
            const firstCell = cells[0];
            if (firstCell.querySelector('.parsiga-order-copy-btn')) return;

            const copyBtn = document.createElement('button');
            copyBtn.className = 'parsiga-order-copy-btn';
            copyBtn.innerHTML = COPY_SVG;
            copyBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                const texts = [];
                for (let i = 0; i <= 5; i++) texts.push(cells[i].textContent.trim());
                copyToClipboard(texts.join('    ')).then(() => {
                    const oldHTML = copyBtn.innerHTML;
                    copyBtn.innerHTML = CHECK_SVG;
                    setTimeout(() => { copyBtn.innerHTML = oldHTML; }, 1000);
                });
            };

            if (firstCell.style.display !== 'flex') {
                firstCell.style.display = 'flex';
                firstCell.style.alignItems = 'center';
                firstCell.style.gap = '8px';
            }
            firstCell.prepend(copyBtn);
        }
    });
}

// --- Data Formatting: Transaction Rows (Employe Template) ---
function handleTransactionRows() {
    if (!window.location.href.includes(URL_ADMIN_TRANS)) return;

    const wsHeaders = document.querySelectorAll('tbody th.ws');
    wsHeaders.forEach(th => {
        if (th.querySelector('.parsiga-employe-btn')) return;

        const btn = document.createElement('button');
        btn.className = 'parsiga-employe-btn';
        btn.textContent = 'ایمپلوی';
        btn.title = "کپی تمپلیت Employe";

        btn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const clone = th.cloneNode(true);
            const internalBtn = clone.querySelector('.parsiga-employe-btn');
            if (internalBtn) internalBtn.remove();
            const baseText = clone.textContent.trim();
            
            const finalText = `${baseText}      Employe      amir`;

            copyToClipboard(finalText).then(() => {
                const originalLabel = btn.textContent;
                btn.textContent = 'کپی شد!';
                const originalBg = btn.style.background;
                btn.style.background = '#10b981';
                setTimeout(() => {
                    btn.textContent = originalLabel;
                    btn.style.background = originalBg;
                }, 1500);
            });
        };

        if (th.style.display !== 'flex') {
            th.style.display = 'flex';
            th.style.alignItems = 'center';
            th.style.gap = '8px';
        }
        th.prepend(btn);
    });
}

// --- Floating Sidebar & Modal Logic ---
function updatePosition() {
    const formData = document.getElementById('form-data');
    if (formData) {
        const rect = formData.getBoundingClientRect();
        document.documentElement.style.setProperty('--parsiga-left', `${rect.left}px`);
    }
}

function initModal() {
    if (document.getElementById('parsiga-modal-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'parsiga-modal-overlay';
    overlay.innerHTML = `
        <div id="parsiga-modal-container">
            <div id="parsiga-modal-header">
                <h3 id="parsiga-modal-title">جزئیات</h3>
                <button id="parsiga-modal-close">بستن</button>
            </div>
            <div id="parsiga-modal-body">
                <div id="parsiga-modal-loader" class="parsiga-spinner"></div>
                <iframe id="parsiga-modal-iframe" frameborder="0" allow="clipboard-write"></iframe>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };
    document.getElementById('parsiga-modal-close').onclick = closeModal;
    const iframe = document.getElementById('parsiga-modal-iframe');
    iframe.onload = () => {
        const loader = document.getElementById('parsiga-modal-loader');
        if (loader) loader.style.display = 'none';
        iframe.style.opacity = '1';
    };
}

function openModal(url, title) {
    const overlay = document.getElementById('parsiga-modal-overlay');
    const iframe = document.getElementById('parsiga-modal-iframe');
    const loader = document.getElementById('parsiga-modal-loader');
    const titleEl = document.getElementById('parsiga-modal-title');
    titleEl.textContent = title;
    iframe.style.opacity = '0';
    if (loader) loader.style.display = 'block';
    overlay.style.display = 'flex';
    iframe.src = url;
}

function closeModal() {
    const overlay = document.getElementById('parsiga-modal-overlay');
    const iframe = document.getElementById('parsiga-modal-iframe');
    if (overlay) overlay.style.display = 'none';
    if (iframe) iframe.src = 'about:blank';
}

function injectTicketActions() {
    const isTicketPage = window.location.href.includes(URL_TICKET_DETAILS);
    const isTopFrame = window === window.top;
    const existing = document.getElementById('parsiga-ticket-actions');

    if (!isTicketPage || !isTopFrame) {
        if (existing) existing.remove();
        document.body.classList.remove("parsiga-ticket-page");
        return;
    }

    const userBtn = document.querySelector('.user_button');
    if (!userBtn) {
        document.body.classList.remove("parsiga-ticket-page");
        return;
    }
    document.body.classList.add("parsiga-ticket-page");
    const userId = userBtn.getAttribute('data');
    if (!userId) return;

    let base64Param = "";
    try { base64Param = "&" + btoa(JSON.stringify({ user: userId })); } catch (e) { return; }

    const ordersLink = `${BASE_URL}?${URL_ORDERS}${base64Param}`;
    const depositsLink = `${BASE_URL}?${URL_DEPOSITS}${base64Param}`;
    const withdrawsLink = `${BASE_URL}?${URL_WITHDRAWS}${base64Param}`;
    const ticketsLink = `${BASE_URL}?${URL_TICKETS}${base64Param}`;
    const userTransLink = `${BASE_URL}?${URL_USER_TRANS}${base64Param}`;
    const betsLink = `${BASE_URL}?${URL_BETS}${base64Param}`;

    initModal();

    if (!existing) {
        const actionContainer = document.createElement('div');
        actionContainer.id = 'parsiga-ticket-actions';
        const createBtn = (label, href, id, iconKey) => {
            const btn = document.createElement('button');
            btn.id = id;
            btn.className = 'parsiga-btn';
            btn.innerHTML = `${ICONS[iconKey]} <span>${label}</span>`;
            btn.onclick = () => openModal(href, label);
            return btn;
        };
        actionContainer.appendChild(createBtn('سفارشات', ordersLink, 'parsiga-btn-orders', 'orders'));
        actionContainer.appendChild(createBtn('تراکنش‌ها', depositsLink, 'parsiga-btn-deposits', 'deposits'));
        actionContainer.appendChild(createBtn('برداشت‌ها', withdrawsLink, 'parsiga-btn-withdraws', 'withdraws'));
        actionContainer.appendChild(createBtn('تیکت‌ها', ticketsLink, 'parsiga-btn-tickets', 'tickets'));
        actionContainer.appendChild(createBtn('تراکنش کلی', userTransLink, 'parsiga-btn-user-trans', 'userTrans'));
                actionContainer.appendChild(createBtn('شرط‌ها', betsLink, 'parsiga-btn-bets', 'bets'));
        const financialBtn = createBtn('ارجاع مالی', '#', 'parsiga-btn-financial', 'financial');
        financialBtn.onclick = (e) => { e.preventDefault(); handleFinancialRefer(userId, ordersLink, depositsLink); };
        actionContainer.appendChild(financialBtn);
        document.body.appendChild(actionContainer);
    } else {
        document.getElementById('parsiga-btn-orders').onclick = () => openModal(ordersLink, 'سفارشات');
        document.getElementById('parsiga-btn-deposits').onclick = () => openModal(depositsLink, 'تراکنش‌ها');
        document.getElementById('parsiga-btn-withdraws').onclick = () => openModal(withdrawsLink, 'برداشت‌ها');
        document.getElementById('parsiga-btn-tickets').onclick = () => openModal(ticketsLink, 'تیکت‌ها');
        document.getElementById('parsiga-btn-user-trans').onclick = () => openModal(userTransLink, 'تراکنش کلی');
                document.getElementById('parsiga-btn-bets').onclick = () => openModal(betsLink, 'شرط‌ها');
        document.getElementById('parsiga-btn-financial').onclick = (e) => { e.preventDefault(); handleFinancialRefer(userId, ordersLink, depositsLink); };
    }
    updatePosition();
}

function injectAdminProfileActions() {
    if (!window.location.href.includes(URL_PROFILE)) return;
    
    const targetElement = document.getElementById('form-data-story');
    if (!targetElement) return;

    let userId = null;
    try {
        const urlParts = window.location.href.split('&');
        for (let i = 1; i < urlParts.length; i++) {
            try {
                const decoded = JSON.parse(atob(urlParts[i]));
                if (decoded) {
                    const id = decoded.id || decoded.user;
                    if (id) {
                        userId = id.toString();
                        break;
                    }
                }
            } catch (e) {}
        }
    } catch (e) {}

    let btn = document.getElementById('parsiga-admin-profile-btn');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'parsiga-admin-profile-btn';
        btn.className = 'parsiga-btn-static';
        btn.innerHTML = `${ICONS.admin} <span>شیفت ادمین</span>`;
        targetElement.prepend(btn);
    }

    const adminTransLink = getAdminTransactionsURL(userId);
    initModal();
    btn.onclick = (e) => {
        e.preventDefault();
        openModal(adminTransLink, 'شیفت ادمین');
    };
}

// --- Global Observer ---
const observer = new MutationObserver(() => {
    injectTicketActions();
    injectAdminProfileActions();
    handleCardNumbers();
    handleOrderRows();
    handleTransactionRows();
});
observer.observe(document.body, { childList: true, subtree: true });

injectTicketActions();
injectAdminProfileActions();
handleCardNumbers();
handleOrderRows();
handleTransactionRows();
window.addEventListener('resize', updatePosition);






// --- Financial Referral Smart Tool ---
function normalizePersianNumbers(str) {
    if (!str) return "";
    const persian = "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩";
    const english = "01234567890123456789";
    let res = "";
    for (let i = 0; i < str.length; i++) {
        const idx = persian.indexOf(str[i]);
        if (idx !== -1) {
            res += english[idx % 10];
        } else {
            res += str[i];
        }
    }
    return res;
}

function parseTicketInfo() {
    // Extract text from message body if available, or full body text
    const messageEls = document.querySelectorAll(".message_body, .ticket_text, .conversation_message, #form-data");
    let combinedText = "";
    if (messageEls.length > 0) {
        messageEls.forEach(el => { combinedText += " " + el.innerText; });
    } else {
        combinedText = document.body.innerText || "";
    }

    const text = normalizePersianNumbers(combinedText);

    // 1. Extract 16-digit card number
    let cardNumber = "";
    const cardMatch = text.match(/(?:^|[^\d])(\d{16})(?:[^\d]|$)/);
    if (cardMatch) {
        const rawCard = cardMatch[1];
        cardNumber = rawCard.replace(/(\d{4})(\d{4})(\d{4})(\d{4})/, "$1-$2-$3-$4");
    }

    // 2. Extract Time (HH:MM)
    let ticketTimeMinutes = null;
    const timeMatch = text.match(/(?:ساعت\s*)?(\d{1,2})[:\/٫.-](\d{1,2})/i);
    if (timeMatch) {
        const h = parseInt(timeMatch[1], 10);
        const m = parseInt(timeMatch[2], 10);
        if (h >= 0 && h < 24 && m >= 0 && m < 60) {
            ticketTimeMinutes = h * 60 + m;
        }
    }

    // 3. Detect Gateway
    let gatewayType = "unknown";
    if (text.includes("شاپرک") || text.toLowerCase().includes("shaparak")) {
        gatewayType = "shaparak";
    } else if (text.includes("کاسپین") || text.toLowerCase().includes("caspian")) {
        gatewayType = "caspian";
    } else if (text.includes("کارت به کارت") || text.includes("به حساب") || text.includes("واریز") || text.includes("به نام")) {
        gatewayType = "kart";
    }

    // 4. Extract Destination Owner Name for Kart be kart
    let destinationName = "";
    if (gatewayType === "kart" || gatewayType === "unknown") {
        const nameMatch = text.match(/(?:به حساب|به نام|بنام|به کارت|واریز به)\s+([\u0600-\u06FF\s\u200c]{3,30}?)(?:\s+واریز|\s+مبلغ|\s+بابت|\s+ولی|\s+رو|\s+لطف|\s+ممنون|\s+ساعت|\s+شماره|\s+شارژ|\d|$)/i);
        if (nameMatch) {
            destinationName = nameMatch[1].trim().replace(/\s+/g, " ");
        }
    }

    return { cardNumber, ticketTimeMinutes, gatewayType, destinationName };
}

async function handleFinancialRefer(userId, ordersUrl, depositsUrl) {
    initModal();
    openModal("about:blank", "ارسال به گروه مالی");
    const iframe = document.getElementById("parsiga-modal-iframe");
    const doc = iframe.contentDocument || iframe.contentWindow.document;

    doc.open();
    doc.write(`
        <!DOCTYPE html>
        <html dir="rtl">
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: system-ui, -apple-system, sans-serif; padding: 25px; background: #f8fafc; color: #1e293b; direction: rtl; text-align: right; margin: 0; }
                .card { background: white; border-radius: 12px; padding: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; max-width: 800px; margin: 0 auto; }
                h2 { margin-top: 0; color: #0f172a; font-size: 1.2rem; display: flex; align-items: center; gap: 8px; border-bottom: 2px solid #f1f5f9; padding-bottom: 12px; }
                .loading { display: flex; align-items: center; gap: 10px; color: #64748b; font-weight: bold; padding: 20px 0; }
                textarea { width: 100%; height: 110px; font-family: monospace; font-size: 0.95rem; font-weight: bold; padding: 12px; border-radius: 8px; border: 1px solid #cbd5e1; background: #f8fafc; color: #0f172a; direction: ltr; text-align: left; resize: vertical; box-sizing: border-box; line-height: 1.6; }
                .copy-btn { background: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 1rem; display: inline-flex; align-items: center; gap: 8px; margin-top: 15px; transition: all 0.2s; }
                .copy-btn:hover { background: #059669; transform: translateY(-1px); }
                .copy-btn.copied { background: #6366f1; }
                .info-badge { display: inline-block; background: #e0f2fe; color: #0369a1; padding: 6px 12px; border-radius: 6px; font-size: 0.85rem; font-weight: bold; margin-bottom: 15px; }
            </style>
        </head>
        <body>
            <div class="card">
                <h2>⚡ متن آماده ارجاع به گروه مالی</h2>
                <div id="status" class="loading">
                    <div>در حال فچ سفارشات (Deposits Orders) و استخراج اطلاعات کارت...</div>
                </div>
                <div id="result-container" style="display:none;">
                    <div id="gateway-badge" class="info-badge"></div>
                    <textarea id="result-text" readonly></textarea>
                    <div>
                        <button id="copy-btn" class="copy-btn">📋 کپی متن الگوی مالی</button>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
    doc.close();

    const parsedTicket = parseTicketInfo();

    try {
        const [ordersRes, depositsRes] = await Promise.all([
            fetch(ordersUrl).then(r => r.text()).catch(() => ""),
            fetch(depositsUrl).then(r => r.text()).catch(() => "")
        ]);

        const parser = new DOMParser();
        const ordersDoc = parser.parseFromString(ordersRes, "text/html");
        const depositsDoc = parser.parseFromString(depositsRes, "text/html");

        const orderRows = Array.from(ordersDoc.querySelectorAll("table tbody tr, tr"));
        let waitingOrders = [];

        orderRows.forEach(row => {
            const cells = Array.from(row.querySelectorAll("td"));
            if (cells.length >= 6) {
                const cellTexts = cells.slice(0, 6).map(c => c.textContent.trim());
                const statusText = cellTexts[5];
                if (statusText.toLowerCase().includes("waiting") || statusText.includes("در انتظار")) {
                    const dateTimeStr = cellTexts[0];
                    const timeM = dateTimeStr.match(/(\d{1,2}):(\d{2})/);
                    let rowMinutes = null;
                    if (timeM) {
                        rowMinutes = parseInt(timeM[1], 10) * 60 + parseInt(timeM[2], 10);
                    }

                    waitingOrders.push({
                        rawRow: cellTexts.join("    "),
                        cellTexts,
                        rowMinutes
                    });
                }
            }
        });

        // Find Best Matching Order
        let selectedOrderRow = "";
        let isKartBeKartOrder = false;

        if (waitingOrders.length > 0) {
            let bestOrder = waitingOrders[0];
            let bestScore = Infinity;

            waitingOrders.forEach(ord => {
                let score = 0;
                if (parsedTicket.ticketTimeMinutes !== null && ord.rowMinutes !== null) {
                    const diff = parsedTicket.ticketTimeMinutes - ord.rowMinutes;
                    if (diff >= 0) {
                        score += diff; // Prioritize closest time prior to ticket time
                    } else {
                        score += Math.abs(diff) + 2000; // Penalty if order time is after ticket time
                    }
                }

                const gatewayStr = (ord.cellTexts[2] + " " + ord.cellTexts[3]).toLowerCase();
                if (parsedTicket.gatewayType === "shaparak" && (gatewayStr.includes("shaparak") || gatewayStr.includes("شاپرک"))) {
                    score -= 500;
                } else if (parsedTicket.gatewayType === "caspian" && (gatewayStr.includes("caspian") || gatewayStr.includes("کاسپین"))) {
                    score -= 500;
                } else if (parsedTicket.gatewayType === "kart" && (gatewayStr.includes("kart") || gatewayStr.includes("کارت"))) {
                    score -= 500;
                }

                if (score < bestScore) {
                    bestScore = score;
                    bestOrder = ord;
                }
            });

            selectedOrderRow = bestOrder.rawRow;
            const fullGatewayText = (bestOrder.cellTexts[2] + " " + bestOrder.cellTexts[3]).toLowerCase();
            if (fullGatewayText.includes("kart") || fullGatewayText.includes("کارت")) {
                isKartBeKartOrder = true;
            }
        }

        // Card number fallback from deposits/deposits page if missing from ticket
        let finalCardNumber = parsedTicket.cardNumber;
        if (!finalCardNumber) {
            const depositsText = normalizePersianNumbers(depositsDoc.body ? depositsDoc.body.innerText : "");
            const depCardM = depositsText.match(/(?:^|[^\d])(\d{16})(?:[^\d]|$)/);
            if (depCardM) {
                finalCardNumber = depCardM[1].replace(/(\d{4})(\d{4})(\d{4})(\d{4})/, "$1-$2-$3-$4");
            }
        }

        // Construct 3-Line Output Format
        const resultLines = [];
        if (selectedOrderRow) {
            resultLines.push(selectedOrderRow);
        } else {
            resultLines.push("اردر غیرمستقیم یافت نشد");
        }

        if (finalCardNumber) {
            resultLines.push(finalCardNumber);
        } else {
            resultLines.push("شماره کارت یافت نشد");
        }

        // Line 3: Destination Name ONLY if Kart be Kart
        if ((isKartBeKartOrder || parsedTicket.gatewayType === "kart") && parsedTicket.destinationName) {
            resultLines.push(parsedTicket.destinationName);
        }

        const finalText = resultLines.join("\n");

        const statusEl = doc.getElementById("status");
        const containerEl = doc.getElementById("result-container");
        const textareaEl = doc.getElementById("result-text");
        const badgeEl = doc.getElementById("gateway-badge");
        const copyBtn = doc.getElementById("copy-btn");

        if (statusEl) statusEl.style.display = "none";
        if (containerEl) containerEl.style.display = "block";

        if (badgeEl) {
            const isKart = isKartBeKartOrder || parsedTicket.gatewayType === "kart";
            badgeEl.textContent = `درگاه: ${isKart ? "کارت به کارت" : (parsedTicket.gatewayType === "shaparak" ? "شاپرک" : "سایر / کاسپین")}`;
        }

        if (textareaEl) {
            textareaEl.value = finalText;
        }

        if (copyBtn) {
            copyBtn.onclick = () => {
                copyToClipboard(finalText).then(() => {
                    copyBtn.textContent = "✓ کپی شد!";
                    copyBtn.classList.add("copied");
                    setTimeout(() => {
                        copyBtn.textContent = "📋 کپی متن الگوی مالی";
                        copyBtn.classList.remove("copied");
                    }, 2000);
                });
            };
        }

    } catch (err) {
        const statusEl = doc.getElementById("status");
        if (statusEl) statusEl.textContent = "خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.";
    }
}
