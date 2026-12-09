import html from "../core.js";
import { connect } from "../store.js";

/* =====================================================================
 * 1. HÀM TIỆN ÍCH: trạng thái, nhóm vai trò, lọc theo URL, phân trang, sinh mã
 * ===================================================================== */
export const PAGE_SIZE = 15
export const STATUS = { active: 'Đang hoạt động', inactive: 'Ngừng hoạt động' }

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
))

export const normalize = s => String(s ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').toLowerCase().trim()

// Chưa có "status" thì coi là đang hoạt động
export const getStatus = e => e.status === STATUS.inactive ? STATUS.inactive : STATUS.active

// Gom vai trò vào 3 nhóm hiển thị ở ô "Cấu trúc vai trò"
export function roleGroup(role) {
    const n = normalize(role)
    if (n.includes('admin') || n.includes('quan tri')) return 'admin'
    if (n.includes('ho tro') || n.includes('support')) return 'support'
    if (n.includes('kho')) return 'warehouse'
    return 'other'
}

export const avatarHtml = (src, cls = 'avatar-img') => src
    ? `<img class="${cls}" src="${esc(src)}" alt="">`
    : `<span class="avatar-empty"><i class="fa-solid fa-user"></i></span>`

// Điều kiện lọc lấy từ URL: ?role=&status=&q=&page=
export function parseQuery(search = location.search) {
    const p = new URLSearchParams(search)
    return {
        role: p.get('role') || '',
        status: p.get('status') || '',
        q: p.get('q') || '',
        page: Math.max(1, parseInt(p.get('page')) || 1)
    }
}

export function queryEmployees(list, search) {
    const f = parseQuery(search)
    const q = normalize(f.q)
    const role = normalize(f.role)
    const filtered = list.filter(e =>
        (!role || normalize(e.role) === role) &&
        (!f.status || getStatus(e) === f.status) &&
        (!q || normalize(`${e.id} ${e.name} ${e.phoneNo} ${e.address} ${e.role} ${e.users} ${e.citizenIdentityCard}`).includes(q))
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

// Sinh mã mới theo kiểu mã hiện có: "NV009" -> "NV010"
export function nextId(list) {
    let best = null
    for (const e of list) {
        const m = String(e.id).match(/^(\D*)(\d+)$/)
        if (m && (!best || Number(m[2]) > best.num)) best = { prefix: m[1], num: Number(m[2]), len: m[2].length }
    }
    if (!best) return 'NV001'
    return best.prefix + String(best.num + 1).padStart(best.len, '0')
}

/* =====================================================================
 * 2. COMPONENT: bảng nhân viên
 * ===================================================================== */
function renderEmpl(list) {
    if (!list.length) {
        return `<tr><td colspan="8" class="text-center py-4">Không tìm thấy nhân viên phù hợp</td></tr>`
    }
    return list.map(v => {
        const st = getStatus(v)
        const off = st === STATUS.inactive
        return `
        <tr class="text-center">
            <td class="text-col">${avatarHtml(v.avatar)}</td>
            <td class="text-col">${esc(v.id)}</td>
            <td class="text-col"><a href="#" class="js-see-info" data-id="${esc(v.id)}">${esc(v.name)}</a></td>
            <td class="text-col">${esc(v.role)}</td>
            <td class="text-col">${esc(v.phoneNo)}</td>
            <td class="text-col">${esc(v.address)}</td>
            <td class="text-col status ${off ? 'status--stopped' : 'status--active'}">${st}</td>
            <td class="text-col"><div class="operation">
                <button class="icon-operation js-edit" data-id="${esc(v.id)}" title="Sửa"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="icon-operation js-see-info" data-id="${esc(v.id)}" title="Xem"><i class="fa-solid fa-eye"></i></button>
                <button class="icon-operation js-remove" data-id="${esc(v.id)}" title="${off ? 'Đã ngừng hoạt động' : 'Ngừng hoạt động'}"${off ? ' disabled style="opacity:.4;cursor:default"' : ''}><i class="fa-regular fa-circle-pause"></i></button>
            </div></td>
        </tr>`
    }).join('')
}

function personnelManagement(data) {
    const { items } = queryEmployees(data.products || [], data.query)
    return html`
        <colgroup>
            <col width = 100>
            <col width = 100>
            <col width = 220>
            <col width = 220>
            <col width = 120>
            <col width = 170>
            <col width = 150>
            <col width = 100>
        </colgroup>
        <tbody>
            <tr class="text-center header-list">
                <td style="border-radius: 10px 0 0 0;">Ảnh đại diện</td>
                <td>Mã nhân viên</td>
                <td>Tên nhân viên</td>
                <td>Quyền Hạn</td>
                <td>Số điện thoại</td>
                <td>Địa chỉ</td>
                <td>Trạng thái</td>
                <td style="border-radius: 0 10px 0 0;">Thao tác</td>
            </tr>
            ${renderEmpl(items)}
        </tbody>
    `
}

export default connect(state => state)(personnelManagement)

/* =====================================================================
 * 3. COMPONENT: phân trang (render vào .pagination-list)
 * ===================================================================== */
const btn = (label, page, { active = false, disabled = false } = {}) =>
    `<button class="page-btn${active ? ' active' : ''}" data-page="${page}"${disabled ? ' disabled' : ''}>${label}</button>`

function paginationView(data) {
    const { page, totalPages, total } = queryEmployees(data.products || [], data.query)
    if (!total) return ''

    const nums = []
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) nums.push(i)
        else if (nums[nums.length - 1] !== '…') nums.push('…')
    }
    const from = (page - 1) * PAGE_SIZE + 1
    const to = Math.min(page * PAGE_SIZE, total)

    return `
        <span class="page-summary">Hiển thị ${from}–${to} / ${total} nhân viên</span>
        <div class="page-buttons">
            ${btn('‹', page - 1, { disabled: page === 1 })}
            ${nums.map(n => n === '…' ? '<span class="page-dots">…</span>' : btn(n, n, { active: n === page })).join('')}
            ${btn('›', page + 1, { disabled: page === totalPages })}
        </div>`
}
export const pagination = connect(state => state)(paginationView)

/* =====================================================================
 * 4. COMPONENT: các ô thống kê trên đầu trang
 * ===================================================================== */
const stat = fn => connect(s => s)(d => String(fn(d.products || [])))
const dot = n => `<i class="fa-solid fa-circle"></i> ${n}`
const inGroup = (list, g) => list.filter(e => roleGroup(e.role) === g).length

export const totalCount = stat(list => list.length)
export const activeCount = stat(list => dot(list.filter(e => getStatus(e) === STATUS.active).length))
export const inactiveCount = stat(list => dot(list.filter(e => getStatus(e) === STATUS.inactive).length))
export const roleCount = stat(list => `${new Set(list.map(e => normalize(e.role)).filter(Boolean)).size} Vai trò`)
export const adminCount = stat(list => inGroup(list, 'admin'))
export const supportCount = stat(list => inGroup(list, 'support'))
export const warehouseCount = stat(list => inGroup(list, 'warehouse'))