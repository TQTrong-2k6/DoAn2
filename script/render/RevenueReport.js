import BASE_URL from '../config.js'
import getData from "../fetch.js";
import { attach } from "../store.js";
import {
    periodLabel, revenueTotal, orderCount, avgOrder, prevLabel, changeVs,
    chart, topProducts, detail, parseQuery
} from "../component/RevenueReport.js"

const BILL_API = 'bill'
const $ = sel => document.querySelector(sel)

/* =====================================================================
 * 1. CHỌN KỲ BÁO CÁO: đổi URL -> dispatch('setQuery') -> render lại
 * ===================================================================== */
function syncControls() {
    const f = parseQuery()
    document.querySelectorAll('.report-view__btn').forEach(b => b.classList.toggle('is-active', b.dataset.view === f.view))
    $('.js-year').value = String(f.year)
    $('.js-month').value = String(f.month)
    $('.js-quarter').value = String(f.quarter)
    $('.js-month-wrap').hidden = f.view !== 'month'
    $('.js-quarter-wrap').hidden = f.view !== 'quarter'
    dispatch('setQuery', location.search)
}

// Đổi URL (không reload) rồi render lại
function navigate(params = {}, { reset = false } = {}) {
    const url = new URL(location.href)
    if (reset) url.search = ''
    for (const [k, v] of Object.entries(params)) {
        if (v === '' || v == null) url.searchParams.delete(k)
        else url.searchParams.set(k, v)
    }
    history.pushState(null, '', url)
    syncControls()
}

// Ô chọn năm: các năm có hóa đơn + năm hiện tại + năm đang chọn trên URL
function populateYears(bills) {
    const years = new Set([new Date().getFullYear(), parseQuery().year])
    for (const b of bills) { const d = new Date(b.createdAt); if (!isNaN(d)) years.add(d.getFullYear()) }
    $('.js-year').innerHTML = [...years].sort((a, b) => b - a).map(y => `<option value="${y}">Năm ${y}</option>`).join('')
}

function initControls() {
    document.querySelectorAll('.report-view__btn').forEach(btn => btn.addEventListener('click', () => {
        const view = btn.dataset.view, f = parseQuery()
        // đổi sang xem theo quý thì chọn luôn quý chứa tháng đang xem
        navigate({ view, ...(view === 'quarter' ? { quarter: Math.ceil(f.month / 3) } : {}) })
    }))

    $('.js-year').addEventListener('change', e => navigate({ year: e.target.value }))
    $('.js-month').addEventListener('change', e => navigate({ month: e.target.value }))
    $('.js-quarter').addEventListener('change', e => navigate({ quarter: e.target.value }))
    $('.reset-filter').addEventListener('click', () => navigate({}, { reset: true }))
    $('.js-print').addEventListener('click', () => window.print())

    // ô tìm kiếm trên thanh menu không dùng ở trang này, chỉ chặn việc tải lại trang
    $('.search').addEventListener('submit', e => e.preventDefault())

    // bấm cột biểu đồ hoặc dòng trong bảng chi tiết -> xem tháng đó
    for (const sel of ['.revenue-chart', '.revenue-detail-panel']) {
        $(sel).addEventListener('click', e => {
            const target = e.target.closest('[data-month]')
            if (target) {
                navigate({ view: 'month', month: target.dataset.month })
                window.scrollTo({ top: 0, behavior: 'smooth' })
            }
        })
    }

    window.addEventListener('popstate', syncControls)
    syncControls()
}

/* =====================================================================
 * 2. KHỞI CHẠY
 * ===================================================================== */
initControls()

function renderReport(list) {
    const bills = Object.values(list).find(v => Array.isArray(v)) || [];

    dispatch('addProducts', bills.flat())
    populateYears(bills)
    attach(periodLabel, '.js-period-label')
    attach(revenueTotal, '.js-rev-total')
    attach(orderCount, '.js-rev-orders')
    attach(avgOrder, '.js-rev-avg')
    attach(changeVs, '.js-rev-change')
    attach(prevLabel, '.js-prev-label')
    attach(chart, '.revenue-chart')
    attach(topProducts, '.top-products')
    attach(detail, '.revenue-detail-panel')
    syncControls()   // chọn lại năm theo URL sau khi đã có option
}

getData(BASE_URL, BILL_API).then(data => renderReport(data));