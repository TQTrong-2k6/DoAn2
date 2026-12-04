import html from "../core.js";
import { connect } from "../store.js";

/* =====================================================================
 * 1. HÀM TIỆN ÍCH: trạng thái tồn kho, định dạng, lọc theo URL, phân trang
 * ===================================================================== */
export const PAGE_SIZE = 15
export const LOW_STOCK = 10

export const STATUS_LABEL = {
    in: 'Còn hàng',
    low: 'Sắp hết hàng',
    out: 'Hết hàng',
    eol: 'Ngừng kinh doanh'
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
))

export const formatPrice = n => Number(n || 0).toLocaleString('vi-VN') + 'đ'

// Sản phẩm chưa có field "stock" thì tạm coi là 20
export const getStock = p => Number(p.stock ?? 20)

export function getStatus(p) {
    if (p.discontinued) return 'eol'
    const s = getStock(p)
    if (s <= 0) return 'out'
    if (s <= LOW_STOCK) return 'low'
    return 'in'
}

const normalize = s => String(s ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').toLowerCase().trim()

// Đọc điều kiện lọc từ URL: ?category=&brand=&stock=&price=min-max&q=&page=
export function parseQuery(search = location.search) {
    const p = new URLSearchParams(search)
    return {
        category: p.get('category') || '',
        brand: p.get('brand') || '',
        stock: p.get('stock') || '',
        price: p.get('price') || '',
        q: p.get('q') || '',
        page: Math.max(1, parseInt(p.get('page')) || 1)
    }
}

export function queryProducts(products, search) {
    const f = parseQuery(search)
    const q = normalize(f.q)
    const [min, max] = f.price ? f.price.split('-').map(Number) : [0, Infinity]

    const filtered = products.filter(p =>
        (!f.category || p.category === f.category) &&
        (!f.brand || p.brand === f.brand) &&
        (!f.stock || getStatus(p) === f.stock) &&
        (!f.price || (p.price >= min && p.price <= max)) &&
        (!q || normalize(`${p.id} ${p.name} ${p.brand} ${p.category} ${p.categoryChild}`).includes(q))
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

/* =====================================================================
 * 2. COMPONENT: bảng sản phẩm
 * ===================================================================== */

function renderProducts(items) {
    if (!items.length) {
        return `<tr><td colspan="9" class="text-center py-4">Không tìm thấy sản phẩm phù hợp</td></tr>`
    }
    return items.map(v => {
        const st = getStatus(v)
        const mainSpecs = Object.values(v.attributes || {}).slice(0, 3).join(' • ')
        return `
        <tr class="text-center list-content">
            <td><input type="checkbox" value="${esc(v.id)}"></td>
            <td><a href="#" class="img-product js-see-info" data-id="${esc(v.id)}"><img src="${esc((v.imageList || [])[0] || '')}" width="40" alt=""><span>ID: ${esc(v.id)}</span></a></td>
            <td><a href="#" class="js-see-info" data-id="${esc(v.id)}">${esc(v.name)}</a></td>
            <td>${esc(mainSpecs)}</td>
            <td>${esc(v.brand)}</td>
            <td>${formatPrice(v.price)}</td>
            <td>${getStock(v)}</td>
            <td class="status status--${st}">${STATUS_LABEL[st]}</td>
            <td><div class="operation">
                <button class="icon-operation js-edit" data-id="${esc(v.id)}" title="Sửa"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="icon-operation js-see-info" data-id="${esc(v.id)}" title="Xem"><i class="fa-solid fa-eye"></i></button>
                <button class="icon-operation js-remove" data-id="${esc(v.id)}" title="Ngừng / kinh doanh lại"><i class="fa-regular fa-circle-pause"></i></button>
            </div></td>
        </tr>`
    }).join('')
}

function invoiceManagement(data) {
    const { items } = queryProducts(data.products || [], data.query)
    return html`
        <colgroup>
            <col width = 50>
            <col width = 70>
            <col width = 400>
            <col width = 400>
            <col width = 70>
            <col width = 120>
            <col width = 50>
            <col width = 80>
            <col width = 90>
        </colgroup>
        <tbody>
            <tr class="text-center header-list">
                <td style="border-radius: 10px 0 0 0;"><input type="checkbox" value="checkAll"></td>
                <td>Ảnh</td>
                <td>Tên linh kiện & danh mục</td>
                <td>Thông số kỹ thuật chính</td>
                <td>Hãng SX</td>
                <td>Giá bán</td>
                <td>Tồn Kho</td>
                <td>Trạng thái</td>
                <td style="border-radius: 0 10px 0 0;">Thao tác</td>
            </tr>
            ${renderProducts(items)}
        </tbody>
    `
}

export default connect(state => state)(invoiceManagement)

/* =====================================================================
 * 3. COMPONENT: phân trang (render vào .pagination-list)
 * ===================================================================== */

const btn = (label, page, { active = false, disabled = false } = {}) =>
    `<button class="page-btn${active ? ' active' : ''}" data-page="${page}"${disabled ? ' disabled' : ''}>${label}</button>`

function paginationView(data) {
    const { page, totalPages, total } = queryProducts(data.products || [], data.query)
    if (!total) return ''

    const nums = []
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) nums.push(i)
        else if (nums[nums.length - 1] !== '…') nums.push('…')
    }

    const from = (page - 1) * PAGE_SIZE + 1
    const to = Math.min(page * PAGE_SIZE, total)

    return `
        <span class="page-summary">Hiển thị ${from}–${to} / ${total} sản phẩm</span>
        <div class="page-buttons">
            ${btn('‹', page - 1, { disabled: page === 1 })}
            ${nums.map(n => n === '…' ? '<span class="page-dots">…</span>' : btn(n, n, { active: n === page })).join('')}
            ${btn('›', page + 1, { disabled: page === totalPages })}
        </div>`
}

export const pagination = connect(state => state)(paginationView)

/* =====================================================================
 * 4. COMPONENT: 4 ô thống kê trên đầu trang
 * ===================================================================== */

const countBy = status => connect(s => s)(d =>
    String((d.products || []).filter(p => getStatus(p) === status).length))

export const lowStockCount = countBy('low')
export const outOfStockCount = countBy('out')
export const eolCount = countBy('eol')

export const inventoryValue = connect(s => s)(d => {
    const n = (d.products || []).filter(p => !p.discontinued)
        .reduce((sum, p) => sum + p.price * getStock(p), 0)
    if (n >= 1e9) return (n / 1e9).toFixed(2) + ' tỷ'
    if (n >= 1e6) return Math.round(n / 1e6).toLocaleString('vi-VN') + ' tr'
    return formatPrice(n)
})