import html from "../core.js";
import { connect } from "../store.js";

/* =====================================================================
 * 1. HÀM TIỆN ÍCH: trạng thái, định dạng, lọc theo URL, phân trang, sinh mã
 * ===================================================================== */
export const PAGE_SIZE = 15
export const STATUS = { active: 'Đang hợp tác', stopped: 'Ngừng hợp tác' }

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
))

export const formatMoney = n => Number(n || 0).toLocaleString('vi-VN') + 'đ'
const compactMoney = n => {
    if (n >= 1e9) return (n / 1e9).toFixed(2) + ' tỷ'
    if (n >= 1e6) return Math.round(n / 1e6).toLocaleString('vi-VN') + ' tr'
    return formatMoney(n)
}

// Nhà cung cấp chưa có field "status" thì coi là đang hợp tác
export const getStatus = s => s.status === STATUS.stopped ? STATUS.stopped : STATUS.active

const normalize = s => String(s ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').toLowerCase().trim()

// Điều kiện lọc lấy từ URL: ?status=&q=&page=
export function parseQuery(search = location.search) {
    const p = new URLSearchParams(search)
    return {
        status: p.get('status') || '',
        q: p.get('q') || '',
        page: Math.max(1, parseInt(p.get('page')) || 1)
    }
}

export function querySuppliers(list, search) {
    const f = parseQuery(search)
    const q = normalize(f.q)
    const filtered = list.filter(s =>
        (!f.status || getStatus(s) === f.status) &&
        (!q || normalize(`${s.id} ${s.name} ${s.address} ${s.phoneNo} ${s.email} ${s.contactPerson} ${s.taxCode}`).includes(q))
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

// Sinh mã mới theo kiểu mã hiện có: "5" -> "6", "NCC009" -> "NCC010"
export function nextId(list) {
    let best = null
    for (const s of list) {
        const m = String(s.id).match(/^(\D*)(\d+)$/)
        if (m && (!best || Number(m[2]) > best.num)) best = { prefix: m[1], num: Number(m[2]), len: m[2].length }
    }
    if (!best) return '1'
    return best.prefix + String(best.num + 1).padStart(best.len, '0')
}

/* =====================================================================
 * 2. COMPONENT: bảng nhà cung cấp
 * ===================================================================== */
function renderSupplier(list) {
    if (!list.length) {
        return `<tr><td colspan="7" class="text-center py-4">Không tìm thấy nhà cung cấp phù hợp</td></tr>`
    }
    return list.map(v => {
        const st = getStatus(v)
        return `
        <tr class="text-center">
            <td class="text-col">${esc(v.id)}</td>
            <td class="text-col"><a href="#" class="js-see-info" data-id="${esc(v.id)}">${esc(v.name)}</a></td>
            <td class="text-col">${esc(v.address)}</td>
            <td class="text-col">${esc(v.phoneNo)}</td>
            <td class="text-col">${esc(v.email)}</td>
            <td class="text-col status ${st === STATUS.active ? 'status--active' : 'status--stopped'}">${st}</td>
            <td class="text-col"><div class="operation">
                <button class="icon-operation js-edit" data-id="${esc(v.id)}" title="Sửa"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="icon-operation js-see-info" data-id="${esc(v.id)}" title="Xem"><i class="fa-solid fa-eye"></i></button>
                <button class="icon-operation js-remove" data-id="${esc(v.id)}" title="${st === STATUS.stopped ? 'Đã ngừng hợp tác' : 'Ngừng hợp tác'}"${st === STATUS.stopped ? ' disabled style="opacity:.4;cursor:default"' : ''}><i class="fa-regular fa-circle-pause"></i></button>
            </div></td>
        </tr>`
    }).join('')
}

function supplierManagement(data) {
    const { items } = querySuppliers(data.products || [], data.query)
    return html`
        <colgroup>
            <col width = 100>
            <col width = 300>
            <col width = 350>
            <col width = 120>
            <col width = 200>
            <col width = 110>
            <col width = 110>
        </colgroup>
        <tbody>
            <tr class="text-center header-list">
                <td style="border-radius: 10px 0 0 0;">Mã nhà cung cấp</td>
                <td>Tên nhà cung cấp</td>
                <td>Địa chỉ</td>
                <td>Số điện thoại</td>
                <td>Email</td>
                <td>Trạng thái</td>
                <td style="border-radius: 0 10px 0 0;">Thao tác</td>
            </tr>
            ${renderSupplier(items)}
        </tbody>
    `
}

export default connect(state => state)(supplierManagement)

/* =====================================================================
 * 3. COMPONENT: phân trang (render vào .pagination-list)
 * ===================================================================== */
const btn = (label, page, { active = false, disabled = false } = {}) =>
    `<button class="page-btn${active ? ' active' : ''}" data-page="${page}"${disabled ? ' disabled' : ''}>${label}</button>`

function paginationView(data) {
    const { page, totalPages, total } = querySuppliers(data.products || [], data.query)
    if (!total) return ''

    const nums = []
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) nums.push(i)
        else if (nums[nums.length - 1] !== '…') nums.push('…')
    }
    const from = (page - 1) * PAGE_SIZE + 1
    const to = Math.min(page * PAGE_SIZE, total)

    return `
        <span class="page-summary">Hiển thị ${from}–${to} / ${total} nhà cung cấp</span>
        <div class="page-buttons">
            ${btn('‹', page - 1, { disabled: page === 1 })}
            ${nums.map(n => n === '…' ? '<span class="page-dots">…</span>' : btn(n, n, { active: n === page })).join('')}
            ${btn('›', page + 1, { disabled: page === totalPages })}
        </div>`
}
export const pagination = connect(state => state)(paginationView)

/* =====================================================================
 * 4. COMPONENT: 5 ô thống kê trên đầu trang
 * ===================================================================== */
const stat = fn => connect(s => s)(d => String(fn(d.products || [])))
const sum = (list, key) => list.reduce((t, s) => t + (Number(s[key]) || 0), 0)

export const totalCount = stat(list => list.length)
export const importValue = stat(list => compactMoney(sum(list, 'monthlyImport')))
export const debtTotal = stat(list => compactMoney(sum(list, 'debt')))
export const activeCount = stat(list => list.filter(s => getStatus(s) === STATUS.active).length)
export const stoppedCount = stat(list => list.filter(s => getStatus(s) === STATUS.stopped).length)