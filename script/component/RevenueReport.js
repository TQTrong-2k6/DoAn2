import { connect } from "../store.js";

/* =====================================================================
 * 1. TÍNH TOÁN: doanh thu theo kỳ, theo tháng, sản phẩm bán chạy
 *    Doanh thu = tổng "total" của các hóa đơn có status "Giao hàng thành công",
 *    tính theo ngày tạo hóa đơn (createdAt).
 * ===================================================================== */
export const REVENUE_STATUS = 'Giao hàng thành công'
const ROMAN = ['', 'I', 'II', 'III', 'IV']
const TOP_LIMIT = 8

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
))
export const fmt = n => Math.round(Number(n) || 0).toLocaleString('vi-VN') + 'đ'

// Số rút gọn cho trục biểu đồ và nhãn cột: 20 tr, 1,5 tỷ ...
const compact = n => {
    const f = (v, u) => `${(Math.round(v * 10) / 10).toString().replace('.', ',')} ${u}`
    if (n >= 1e9) return f(n / 1e9, 'tỷ')
    if (n >= 1e6) return f(n / 1e6, 'tr')
    if (n >= 1e3) return f(n / 1e3, 'k')
    return String(Math.round(n))
}

const pad2 = n => String(n).padStart(2, '0')
const toDate = v => { const d = new Date(v); return isNaN(d) ? null : d }
const fmtDateTime = d => `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`

export const labelOf = (view, d) =>
    view === 'year' ? `Năm ${d.getFullYear()}`
    : view === 'quarter' ? `Quý ${ROMAN[Math.floor(d.getMonth() / 3) + 1]}/${d.getFullYear()}`
    : `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`

// Kỳ đang chọn lấy từ URL: ?view=month|quarter|year&year=&month=&quarter=  (mặc định: tháng hiện tại)
export function parseQuery(search = location.search) {
    const p = new URLSearchParams(search), now = new Date()
    const num = (k, def, min, max) => { const n = parseInt(p.get(k)); return n >= min && n <= max ? n : def }
    return {
        view: ['month', 'quarter', 'year'].includes(p.get('view')) ? p.get('view') : 'month',
        year: num('year', now.getFullYear(), 2000, 2100),
        month: num('month', now.getMonth() + 1, 1, 12),
        quarter: num('quarter', Math.floor(now.getMonth() / 3) + 1, 1, 4)
    }
}

// [bắt đầu, kết thúc) của kỳ đang chọn và kỳ liền trước
function ranges({ view, year, month, quarter }) {
    if (view === 'year')
        return { cur: [new Date(year, 0, 1), new Date(year + 1, 0, 1)], prev: [new Date(year - 1, 0, 1), new Date(year, 0, 1)] }
    if (view === 'quarter') {
        const m0 = (quarter - 1) * 3
        return { cur: [new Date(year, m0, 1), new Date(year, m0 + 3, 1)], prev: [new Date(year, m0 - 3, 1), new Date(year, m0, 1)] }
    }
    return { cur: [new Date(year, month - 1, 1), new Date(year, month, 1)], prev: [new Date(year, month - 2, 1), new Date(year, month - 1, 1)] }
}

let memo = { list: null, search: null, out: null }   // 8 component cùng dùng 1 kết quả tính toán

export function analyze(list, search) {
    if (memo.list === list && memo.search === search) return memo.out

    const f = parseQuery(search)
    const { cur, prev } = ranges(f)
    const sold = list.map(b => ({ b, d: toDate(b.createdAt), total: Number(b.total) || 0 }))
        .filter(x => x.d && x.b.status === REVENUE_STATUS)

    const within = ([s, e]) => sold.filter(x => x.d >= s && x.d < e)
    const summarize = arr => {
        const revenue = arr.reduce((t, x) => t + x.total, 0)
        return { orders: arr.length, revenue, avg: arr.length ? revenue / arr.length : 0 }
    }
    const curList = within(cur).sort((a, b) => b.d - a.d)

    // doanh thu 12 tháng của năm đang chọn (cho biểu đồ)
    const months = Array.from({ length: 12 }, () => ({ revenue: 0, orders: 0 }))
    for (const x of sold) if (x.d.getFullYear() === f.year) {
        months[x.d.getMonth()].revenue += x.total
        months[x.d.getMonth()].orders++
    }

    // sản phẩm bán chạy trong kỳ: gộp theo table + id
    const map = new Map()
    for (const { b } of curList) for (const it of b.items || []) {
        const key = `${it.table ?? ''}:${it.id ?? it.name}`
        const acc = map.get(key) || { name: it.name, image: it.image, quantity: 0, revenue: 0 }
        acc.quantity += Number(it.quantity) || 0
        acc.revenue += (Number(it.price) || 0) * (Number(it.quantity) || 0)
        map.set(key, acc)
    }
    const top = [...map.values()].sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue).slice(0, TOP_LIMIT)

    const selected = new Set(f.view === 'year' ? [...Array(12).keys()]
        : f.view === 'quarter' ? [0, 1, 2].map(i => (f.quarter - 1) * 3 + i) : [f.month - 1])

    return (memo = { list, search, out: {
        f, selected, months, top, bills: curList,
        label: labelOf(f.view, cur[0]),
        prevLabel: labelOf(f.view, prev[0]),
        cur: summarize(curList),
        prev: summarize(within(prev))
    } }).out
}

/* =====================================================================
 * 2. COMPONENT: các ô thống kê trên đầu trang
 * ===================================================================== */
const stat = fn => connect(s => s)(d => fn(analyze(d.products || [], d.query)))

export const periodLabel = stat(a => esc(a.label))
export const revenueTotal = stat(a => fmt(a.cur.revenue))
export const orderCount = stat(a => String(a.cur.orders))
export const avgOrder = stat(a => fmt(a.cur.avg))
export const prevLabel = stat(a => `so với ${esc(a.prevLabel)}`)
export const changeVs = stat(a => {
    if (!a.prev.revenue) return a.cur.revenue ? '<span class="rv-up">Mới phát sinh</span>' : '—'
    const pct = (a.cur.revenue - a.prev.revenue) / a.prev.revenue * 100
    return `<span class="${pct >= 0 ? 'rv-up' : 'rv-down'}">${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct).toFixed(1).replace('.', ',')}%</span>`
})

/* =====================================================================
 * 3. COMPONENT: biểu đồ cột doanh thu 12 tháng (SVG, không cần thư viện)
 * ===================================================================== */
const niceStep = x => {
    const p = Math.pow(10, Math.floor(Math.log10(x))), n = x / p
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p
}

export const chart = stat(a => {
    const W = 760, H = 320, L = 64, R = 14, T = 26, B = 34
    const plotH = H - T - B, slot = (W - L - R) / 12, bw = slot * 0.58
    const max = Math.max(...a.months.map(m => m.revenue))
    const yearTotal = a.months.reduce((t, m) => t + m.revenue, 0)

    const head = `<h3 class="rv-title">Doanh thu theo tháng <small>Năm ${a.f.year}</small></h3>
        <div class="rv-sub">Tổng cả năm: <strong>${fmt(yearTotal)}</strong> · Bấm vào cột để xem chi tiết tháng đó</div>`
    if (!max) return head + `<div class="rv-empty">Chưa có doanh thu nào trong năm ${a.f.year}.</div>`

    const step = niceStep(max / 4), top = Math.ceil(max / step) * step
    const y = v => T + (1 - v / top) * plotH

    let svg = ''
    for (let v = 0; v <= top + step / 2; v += step) {
        svg += `<line class="rv-grid-line" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/>
                <text class="rv-axis" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${compact(v)}</text>`
    }
    a.months.forEach((m, i) => {
        const x = L + slot * i + (slot - bw) / 2, h = (m.revenue / top) * plotH, sel = a.selected.has(i)
        svg += `<g class="rv-col" data-month="${i + 1}">
            <title>Tháng ${i + 1}: ${fmt(m.revenue)} · ${m.orders} đơn</title>
            <rect class="rv-bar${sel ? ' is-sel' : ''}" x="${x}" y="${y(m.revenue)}" width="${bw}" height="${h}" rx="3"/>
            <rect class="rv-hit" x="${L + slot * i}" y="${T}" width="${slot}" height="${plotH}"/>
        </g>
        <text class="rv-axis${sel ? ' is-sel' : ''}" x="${L + slot * i + slot / 2}" y="${H - 12}" text-anchor="middle">T${i + 1}</text>`
        if (sel && m.revenue) svg += `<text class="rv-val" x="${L + slot * i + slot / 2}" y="${y(m.revenue) - 6}" text-anchor="middle">${compact(m.revenue)}</text>`
    })
    return head + `<svg class="rv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ doanh thu theo tháng">${svg}</svg>
        <div class="rv-legend"><span class="rv-dot is-sel"></span> Kỳ đang chọn <span class="rv-dot"></span> Các tháng khác</div>`
})

/* =====================================================================
 * 4. COMPONENT: sản phẩm bán chạy trong kỳ
 * ===================================================================== */
export const topProducts = stat(a => {
    const head = `<h3 class="rv-title">Sản phẩm bán chạy <small>${esc(a.label)}</small></h3>`
    if (!a.top.length) return head + `<div class="rv-empty">Chưa có sản phẩm nào được bán trong kỳ này.</div>`
    const maxQty = a.top[0].quantity || 1
    return head + `<ol class="rv-top">${a.top.map((p, i) => `
        <li>
            <span class="rv-rank rv-rank--${i + 1}">${i + 1}</span>
            ${p.image ? `<img src="${esc(p.image)}" alt="">` : '<span class="rv-noimg"></span>'}
            <div class="rv-top__info">
                <div class="rv-top__name" title="${esc(p.name)}">${esc(p.name)}</div>
                <div class="rv-top__meta"><strong>${p.quantity}</strong> đã bán · ${fmt(p.revenue)}</div>
                <div class="rv-top__bar"><span style="width: ${Math.max(4, p.quantity / maxQty * 100)}%"></span></div>
            </div>
        </li>`).join('')}</ol>`
})

/* =====================================================================
 * 5. COMPONENT: chi tiết theo kỳ (năm/quý -> theo tháng, tháng -> danh sách hóa đơn)
 * ===================================================================== */
export const detail = stat(a => {
    const { f } = a
    const head = `<h3 class="rv-title">Chi tiết doanh thu <small>${esc(a.label)}</small></h3>`

    if (f.view === 'month') {
        if (!a.bills.length) return head + `<div class="rv-empty">Không có hóa đơn hoàn thành trong tháng này.</div>`
        return head + `<div class="rv-scroll"><table class="rv-table">
            <thead><tr><th>Mã hóa đơn</th><th>Thời gian</th><th>Khách hàng</th><th class="num">Số SP</th><th class="num">Tổng tiền</th></tr></thead>
            <tbody>${a.bills.map(({ b, d, total }) => `<tr>
                <td>${esc(b.id)}</td><td>${fmtDateTime(d)}</td><td>${esc(b.customer?.name)}</td>
                <td class="num">${(b.items || []).reduce((t, i) => t + (Number(i.quantity) || 0), 0)}</td>
                <td class="num">${fmt(total)}</td></tr>`).join('')}</tbody>
            <tfoot><tr><td colspan="4">Tổng (${a.cur.orders} đơn)</td><td class="num">${fmt(a.cur.revenue)}</td></tr></tfoot>
        </table></div>`
    }

    const idx = f.view === 'year' ? [...Array(12).keys()] : [0, 1, 2].map(i => (f.quarter - 1) * 3 + i)
    const total = idx.reduce((t, i) => t + a.months[i].revenue, 0)
    const orders = idx.reduce((t, i) => t + a.months[i].orders, 0)
    return head + `<div class="rv-scroll"><table class="rv-table">
        <thead><tr><th>Tháng</th><th class="num">Số đơn</th><th class="num">Doanh thu</th><th class="num">Tỷ trọng</th></tr></thead>
        <tbody>${idx.map(i => {
            const m = a.months[i], share = total ? m.revenue / total * 100 : 0
            return `<tr class="rv-row" data-month="${i + 1}" title="Bấm để xem chi tiết tháng ${i + 1}">
                <td>Tháng ${i + 1}</td><td class="num">${m.orders}</td><td class="num">${fmt(m.revenue)}</td>
                <td class="num"><span class="rv-share"><span style="width: ${share}%"></span></span> ${share.toFixed(1).replace('.', ',')}%</td></tr>`
        }).join('')}</tbody>
        <tfoot><tr><td>Tổng</td><td class="num">${orders}</td><td class="num">${fmt(total)}</td><td class="num">100%</td></tr></tfoot>
    </table></div>`
})