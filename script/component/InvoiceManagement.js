import html from "../core.js";
import { connect } from "../store.js";

/* =====================================================================
 * 1. HÀM TIỆN ÍCH: trạng thái, nút thao tác theo trạng thái, lọc theo URL, sinh mã
 * ===================================================================== */
export const PAGE_SIZE = 15

export const STATUS = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    cancelled: 'Đã hủy',
    shipping: 'Đang vận chuyển',
    delivered: 'Giao hàng thành công'
}

// Nút nào được hiện ở từng trạng thái
export const ACTIONS = {
    [STATUS.pending]:   ['confirm', 'edit', 'see', 'remove'],   // chờ xác nhận: ẩn vận chuyển + giao thành công
    [STATUS.confirmed]: ['edit', 'see', 'transport'],           // đã xác nhận: ẩn xác nhận/từ chối, còn sửa + xem (+ vận chuyển để đơn đi tiếp)
    [STATUS.cancelled]: ['edit', 'see'],                        // đã hủy: chỉ còn sửa + xem
    [STATUS.shipping]:  ['delivered', 'see'],                   // đang giao: chỉ còn giao thành công + xem
    [STATUS.delivered]: ['see']                                 // giao xong: chỉ còn xem
}
export const actionsOf = bill => ACTIONS[bill.status] || ['see']

const BUTTONS = {
    confirm:   { cls: 'js-confirm',       title: 'Xác nhận hóa đơn',      icon: 'fa-solid fa-check' },
    edit:      { cls: 'js-edit',          title: 'Sửa',                   icon: 'fa-solid fa-pen-to-square' },
    see:       { cls: 'js-see-info',      title: 'Xem',                   icon: 'fa-solid fa-eye' },
    transport: { cls: 'js-see-transport', title: 'Vận chuyển',            icon: 'fa-solid fa-truck' },
    delivered: { cls: 'js-delivered',     title: 'Giao hàng thành công',  icon: 'fa-solid fa-circle-check' },
    remove:    { cls: 'js-remove',        title: 'Từ chối hóa đơn',       icon: 'fa-solid fa-xmark' }
}
const BUTTON_ORDER = ['confirm', 'edit', 'see', 'transport', 'delivered', 'remove']

export const STATUS_CLASS = {
    [STATUS.pending]: 'status--pending',
    [STATUS.confirmed]: 'status--confirmed',
    [STATUS.cancelled]: 'status--cancelled',
    [STATUS.shipping]: 'status--shipping',
    [STATUS.delivered]: 'status--delivered'
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
))
export const fmt = n => Math.round(Number(n) || 0).toLocaleString('vi-VN') + 'đ'

export const normalize = s => String(s ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').toLowerCase().trim()

// Tên field phương thức thanh toán trong hóa đơn -> đổi ở đây nếu db của bạn đặt tên khác
export const getPayment = b => b.paymentMethod ?? ''

// Điều kiện lọc lấy từ URL: ?status=&payment=&q=&page=
export function parseQuery(search = location.search) {
    const p = new URLSearchParams(search)
    return {
        status: p.get('status') || '',
        payment: p.get('payment') || '',
        q: p.get('q') || '',
        page: Math.max(1, parseInt(p.get('page')) || 1)
    }
}

export function queryBills(list, search) {
    const f = parseQuery(search)
    const q = normalize(f.q)
    const pay = normalize(f.payment)
    const filtered = list.filter(b =>
        (!f.status || b.status === f.status) &&
        (!pay || normalize(getPayment(b)) === pay) &&
        (!q || normalize(
            `${b.id} ${fmtDate(b.createdAt)} ${b.customer?.name} ${b.customer?.mobile} ${b.customer?.email} ${b.customer?.address} ${b.customer?.province} ${b.status} ` +
            (b.items || []).map(i => i.name).join(' ')
        ).includes(q))
    )
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const page = Math.min(f.page, totalPages)
    return {
        items: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        total: filtered.length,
        page,
        totalPages
    }
}

// Mã hóa đơn ngẫu nhiên 11 ký tự (giống dạng "4EvfOMzPY0Q" trong db)
export function newId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
    return Array.from(crypto.getRandomValues(new Uint8Array(11)), n => chars[n % chars.length]).join('')
}

// createdAt dạng ISO ("2026-12-15T04:48:41.175Z") -> 15/12/2026 ; không đọc được thì giữ nguyên
const toDate = v => { const d = new Date(v); return isNaN(d) ? null : d }
const pad2 = n => String(n).padStart(2, '0')
export const fmtDate = v => { const d = toDate(v); return d ? `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}` : String(v ?? '') }
export const fmtDateTime = v => { const d = toDate(v); return d ? `${fmtDate(v)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}` : String(v ?? '') }

/* =====================================================================
 * 2. COMPONENT: bảng hóa đơn
 * ===================================================================== */
function renderButtons(bill) {
    const allowed = actionsOf(bill)
    return BUTTON_ORDER.filter(k => allowed.includes(k)).map(k => {
        const b = BUTTONS[k]
        return `<button class="icon-operation ${b.cls}" data-id="${esc(bill.id)}" title="${b.title}"><i class="${b.icon}"></i></button>`
    }).join('')
}

function renderInvoice(invoices) {
    if (!invoices.length) {
        return `<tr><td colspan="8" class="text-center py-4">Không tìm thấy hóa đơn phù hợp</td></tr>`
    }
    return invoices.map(v => `
        <tr>
            <td class="text-col">${esc(v.id)}</td>
            <td class="text-col">${esc(fmtDate(v.createdAt))}</td>
            <td class="text-col">
                <span style="font-weight: 500;">${esc(v.customer?.name)}</span>
                <div style="padding-top: 5px; display: flex; flex-direction: column;">
                    <span style="font-size: 11px;">SDT: ${esc(v.customer?.mobile)}</span>
                    <span style="font-size: 11px;">Email: ${esc(v.customer?.email)}</span>
                </div>
            </td>
            <td class="text-col">
                ${(v.items || []).map(item => `
                    <span style="display: flex; justify-content: space-between; padding: 5px 10px 0; align-items: center;">
                        <span style="padding-right: 5px">${esc(item.name)}</span>
                        <span style="font-weight: 500; font-size: 12px;">x${esc(item.quantity)}</span>
                    </span>
                    `).join('')}
            </td>
            <td class="text-col" style="color: red; font-weight: 500;">${fmt(v.total)}</td>
            <td class="text-col">${esc(getPayment(v)) || '—'}</td>
            <td class="text-col status ${STATUS_CLASS[v.status] || ''}">${esc(v.status)}</td>
            <td class="text-col"><div class="operation">${renderButtons(v)}</div></td>
        </tr>
    `).join('')
}

function InvoiceManagement(data) {
    const { items } = queryBills(data.products || [], data.query)
    return html`
        <colgroup>
            <col width = 100>
            <col width = 120>
            <col width = 180>
            <col width = 300>
            <col width = 120>
            <col width = 130>
            <col width = 130>
            <col width = 120>
        </colgroup>
        <tbody>
            <tr class="text-center header-list">
                <td style="border-radius: 10px 0 0 0;">Mã hóa đơn</td>
                <td>Thời gian</td>
                <td>Tên khách hàng</td>
                <td>Chi tiết sản phẩm</td>
                <td>Tổng tiền</td>
                <td>Thanh toán</td>
                <td>Trạng thái</td>
                <td style="border-radius: 0 10px 0 0;">Thao tác</td>
            </tr>
            ${renderInvoice(items)}
        </tbody>
    `
}

export default connect(state => state)(InvoiceManagement)

/* =====================================================================
 * 3. COMPONENT: phân trang (render vào .pagination-list)
 * ===================================================================== */
const btn = (label, page, { active = false, disabled = false } = {}) =>
    `<button class="page-btn${active ? ' active' : ''}" data-page="${page}"${disabled ? ' disabled' : ''}>${label}</button>`

function paginationView(data) {
    const { page, totalPages, total } = queryBills(data.products || [], data.query)
    if (!total) return ''

    const nums = []
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) nums.push(i)
        else if (nums[nums.length - 1] !== '…') nums.push('…')
    }
    const from = (page - 1) * PAGE_SIZE + 1
    const to = Math.min(page * PAGE_SIZE, total)

    return `
        <span class="page-summary">Hiển thị ${from}–${to} / ${total} hóa đơn</span>
        <div class="page-buttons">
            ${btn('‹', page - 1, { disabled: page === 1 })}
            ${nums.map(n => n === '…' ? '<span class="page-dots">…</span>' : btn(n, n, { active: n === page })).join('')}
            ${btn('›', page + 1, { disabled: page === totalPages })}
        </div>`
}
export const pagination = connect(state => state)(paginationView)

/* =====================================================================
 * 4. COMPONENT: 2 ô thống kê trên đầu trang
 * ===================================================================== */
const stat = fn => connect(s => s)(d => String(fn(d.products || [])))
export const pendingCount = stat(list => list.filter(b => b.status === STATUS.pending).length)
export const totalCount = stat(list => list.length)