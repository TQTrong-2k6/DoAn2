import html from "../core.js";
import { connect } from "../store.js";

/* =====================================================================
 * 1. HÀM TIỆN ÍCH: trạng thái, nút thao tác theo trạng thái, lọc theo URL, sinh mã
 * ===================================================================== */
export const PAGE_SIZE = 15

export const STATUS = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    inspecting: 'Đang kiểm hàng',
    stocked: 'Đã nhập kho',
    cancelled: 'Đã hủy'
}

export const PAYMENT_METHODS = ['Tiền mặt', 'Chuyển khoản', 'Nợ trước']

// Nút nào được hiện ở từng trạng thái (nút "xem" luôn có)
export const ACTIONS = {
    [STATUS.pending]:    ['confirm', 'edit', 'see', 'remove'],   // chờ xác nhận: sửa + hủy (+ nút nhà cung cấp xác nhận để phiếu đi tiếp)
    [STATUS.confirmed]:  ['see', 'inspect'],                     // NCC đã xác nhận: xem + kiểm hàng
    [STATUS.inspecting]: ['see', 'stockin'],                     // đang kiểm hàng: xem + xác nhận đã nhập kho
    [STATUS.stocked]:    ['see'],                                // đã nhập kho: chỉ xem
    [STATUS.cancelled]:  ['see']                                 // đã hủy: chỉ xem
}
export const actionsOf = r => ACTIONS[r.status] || ['see']

const BUTTONS = {
    confirm: { cls: 'js-confirm',  title: 'Nhà cung cấp đã xác nhận', icon: 'fa-solid fa-check' },
    edit:    { cls: 'js-edit',     title: 'Sửa phiếu nhập',            icon: 'fa-solid fa-pen-to-square' },
    see:     { cls: 'js-see-info', title: 'Xem',                       icon: 'fa-solid fa-eye' },
    inspect: { cls: 'js-inspect',  title: 'Kiểm hàng',                 icon: 'fa-solid fa-clipboard-check' },
    stockin: { cls: 'js-stock-in', title: 'Xác nhận đã nhập kho',      icon: 'fa-solid fa-warehouse' },
    remove:  { cls: 'js-remove',   title: 'Hủy phiếu nhập',            icon: 'fa-solid fa-xmark' }
}
const BUTTON_ORDER = ['confirm', 'edit', 'see', 'inspect', 'stockin', 'remove']

// dùng lại các class màu trạng thái trong BillManagement.additions.css
export const STATUS_CLASS = {
    [STATUS.pending]: 'status--pending',
    [STATUS.confirmed]: 'status--confirmed',
    [STATUS.inspecting]: 'status--shipping',
    [STATUS.stocked]: 'status--delivered',
    [STATUS.cancelled]: 'status--cancelled'
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
))
export const fmt = n => Math.round(Number(n) || 0).toLocaleString('vi-VN') + 'đ'

export const normalize = s => String(s ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').toLowerCase().trim()

// createdAt dạng ISO ("2026-12-15T05:37:32.768Z") -> 15/12/2026 ; không đọc được thì giữ nguyên
const toDate = v => { const d = new Date(v); return isNaN(d) ? null : d }
const pad2 = n => String(n).padStart(2, '0')
export const fmtDate = v => { const d = toDate(v); return d ? `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}` : String(v ?? '') }
export const fmtDateTime = v => { const d = toDate(v); return d ? `${fmtDate(v)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}` : String(v ?? '') }

// Tên field phương thức thanh toán trong phiếu nhập -> đổi ở đây nếu db của bạn đặt tên khác
export const getPayment = r => r.paymentMethod ?? ''

// Điều kiện lọc lấy từ URL: ?status=&payment=&supplier=&q=&page=
export function parseQuery(search = location.search) {
    const p = new URLSearchParams(search)
    return {
        status: p.get('status') || '',
        payment: p.get('payment') || '',
        supplier: p.get('supplier') || '',
        q: p.get('q') || '',
        page: Math.max(1, parseInt(p.get('page')) || 1)
    }
}

export function queryReceipts(list, search) {
    const f = parseQuery(search)
    const q = normalize(f.q)
    const pay = normalize(f.payment)
    const sup = normalize(f.supplier)
    const filtered = list.filter(r =>
        (!f.status || r.status === f.status) &&
        (!pay || normalize(getPayment(r)) === pay) &&
        (!sup || normalize(r.supplier) === sup) &&
        (!q || normalize(
            `${r.id} ${fmtDate(r.createdAt)} ${r.supplier} ${r.emplName} ${r.status} ${r.note} ` +
            (r.items || []).map(i => i.name).join(' ')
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

// Sinh mã mới theo kiểu mã hiện có: "HDN-0009" -> "HDN-0010"
export function nextId(list) {
    let best = null
    for (const r of list) {
        const m = String(r.id).match(/^(\D*)(\d+)$/)
        if (m && (!best || Number(m[2]) > best.num)) best = { prefix: m[1], num: Number(m[2]), len: m[2].length }
    }
    if (!best) return 'HDN-0001'
    return best.prefix + String(best.num + 1).padStart(best.len, '0')
}

/* =====================================================================
 * 2. COMPONENT: bảng phiếu nhập
 * ===================================================================== */
function renderButtons(r) {
    const allowed = actionsOf(r)
    return BUTTON_ORDER.filter(k => allowed.includes(k)).map(k => {
        const b = BUTTONS[k]
        return `<button class="icon-operation ${b.cls}" data-id="${esc(r.id)}" title="${b.title}"><i class="${b.icon}"></i></button>`
    }).join('')
}

function renderStockIn(list) {
    if (!list.length) {
        return `<tr><td colspan="8" class="text-center py-4">Không tìm thấy phiếu nhập phù hợp</td></tr>`
    }
    return list.map(v => `
        <tr class="text-center">
            <td class="text-col">${esc(v.id)}</td>
            <td class="text-col">${esc(fmtDate(v.createdAt))}</td>
            <td class="text-col"><a href="#" class="js-see-info" data-id="${esc(v.id)}">${esc(v.supplier)}</a></td>
            <td class="text-col">${esc(v.emplName)}</td>
            <td class="text-col">${esc(v.totalQuantity)}</td>
            <td class="text-col" style="color: red; font-weight: 500;">${fmt(v.total)}</td>
            <td class="text-col status ${STATUS_CLASS[v.status] || ''}">${esc(v.status)}</td>
            <td class="text-col"><div class="operation">${renderButtons(v)}</div></td>
        </tr>
    `).join('')
}

function InboundManagement(data) {
    const { items } = queryReceipts(data.products || [], data.query)
    return html`
        <colgroup>
            <col width = 100>
            <col width = 130>
            <col width = 220>
            <col width = 200>
            <col width = 120>
            <col width = 170>
            <col width = 150>
            <col width = 120>
        </colgroup>
        <tbody>
            <tr class="text-center header-list">
                <td style="border-radius: 10px 0 0 0;">Mã phiếu nhập</td>
                <td>Thời gian lập</td>
                <td>Nhà cung cấp</td>
                <td>Người lập</td>
                <td>Số lượng</td>
                <td>Tổng tiền</td>
                <td>Trạng thái</td>
                <td style="border-radius: 0 10px 0 0;">Thao tác</td>
            </tr>
            ${renderStockIn(items)}
        </tbody>`
}

export default connect(state => state)(InboundManagement)

/* =====================================================================
 * 3. COMPONENT: phân trang (render vào .pagination-list)
 * ===================================================================== */
const btn = (label, page, { active = false, disabled = false } = {}) =>
    `<button class="page-btn${active ? ' active' : ''}" data-page="${page}"${disabled ? ' disabled' : ''}>${label}</button>`

function paginationView(data) {
    const { page, totalPages, total } = queryReceipts(data.products || [], data.query)
    if (!total) return ''

    const nums = []
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) nums.push(i)
        else if (nums[nums.length - 1] !== '…') nums.push('…')
    }
    const from = (page - 1) * PAGE_SIZE + 1
    const to = Math.min(page * PAGE_SIZE, total)

    return `
        <span class="page-summary">Hiển thị ${from}–${to} / ${total} phiếu nhập</span>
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
export const pendingCount = stat(list => list.filter(r => r.status === STATUS.pending).length)
export const totalCount = stat(list => list.length)