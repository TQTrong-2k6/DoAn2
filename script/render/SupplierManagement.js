import BASE_URL from '../config.js'
import getData, { addData, updateData, patchData } from "../fetch.js";
import { attach, connect } from "../store.js";
import SupplierManagement, {
    pagination, totalCount, importValue, debtTotal, activeCount, stoppedCount,
    PAGE_SIZE, STATUS, esc, formatMoney, getStatus, parseQuery, nextId
} from "../component/SupplierManagement.js"

const SUPPLIER_API = 'supplierManagement'
const getState = connect()(state => state)
const findSupplier = id => (getState().products || []).find(s => String(s.id) === String(id))

/* =====================================================================
 * 1. LỌC / TÌM KIẾM / PHÂN TRANG: đổi URL -> dispatch('setQuery')
 * ===================================================================== */
// Thứ tự 5 ô thống kê -> giá trị ?status= ('' = bỏ lọc, null = không bấm được)
const STAT_CARDS = ['', null, null, STATUS.active, STATUS.stopped]
const STATUS_SELECT = '.filter-computer-components'

function syncControls() {
    const f = parseQuery()
    document.querySelector(STATUS_SELECT).value = f.status
    document.querySelector('.textSeach').value = f.q
    document.querySelectorAll('.header-info__manager').forEach((card, i) =>
        card.classList.toggle('is-active', !!STAT_CARDS[i] && STAT_CARDS[i] === f.status))
    dispatch('setQuery', location.search)
}

// Đổi URL (không reload) rồi render lại
function navigate(params = {}, { reset = false } = {}) {
    const url = new URL(location.href)
    if (reset) url.search = ''
    for (const [k, v] of Object.entries(params)) {
        if (v === '' || v == null || (k === 'page' && Number(v) === 1)) url.searchParams.delete(k)
        else url.searchParams.set(k, v)
    }
    history.pushState(null, '', url)
    syncControls()
}

function initFilters() {
    document.querySelector(STATUS_SELECT).addEventListener('change', e =>
        navigate({ status: e.target.value, page: null }))

    document.querySelector('.reset-filter').addEventListener('click', () => navigate({}, { reset: true }))

    document.querySelector('.search').addEventListener('submit', e => {
        e.preventDefault()
        navigate({ q: document.querySelector('.textSeach').value.trim(), page: null })
    })

    document.querySelector('.pagination-list').addEventListener('click', e => {
        const b = e.target.closest('.page-btn:not([disabled])')
        if (!b) return
        navigate({ page: b.dataset.page })
        document.querySelector('.list-info').scrollIntoView({ behavior: 'smooth' })
    })

    // Click ô thống kê -> lọc theo trạng thái (click lần nữa để bỏ lọc)
    document.querySelectorAll('.header-info__manager').forEach((card, i) => {
        const status = STAT_CARDS[i]
        if (status === null || status === undefined) return
        card.classList.add('is-clickable')
        card.addEventListener('click', () => {
            const active = !!status && parseQuery().status === status
            navigate({ status: active ? '' : status, page: null })
            document.querySelector('.list-info').scrollIntoView({ behavior: 'smooth' })
        })
    })

    window.addEventListener('popstate', syncControls)
    syncControls() // khôi phục select + ô tìm kiếm theo URL khi reload
}

/* =====================================================================
 * 2. THÊM / SỬA / XEM / XÓA (modal trong .fancybox__viewport)
 * ===================================================================== */
const viewport = document.querySelector('.fancybox__viewport')
const box = viewport.querySelector('.view-edit')

const openModal = content => { box.innerHTML = content; viewport.classList.remove('hidden'); document.body.style.overflow = 'hidden' }
const closeModal = () => { viewport.classList.add('hidden'); box.innerHTML = ''; document.body.style.overflow = '' }

const field = (label, name, value = '', attrs = '', cls = '') =>
    `<label class="pf-field ${cls}"><span>${label}</span><input name="${name}" value="${esc(value)}" ${attrs}></label>`

function formHtml(s = {}) {
    const st = getStatus(s)
    return `
    <form class="product-form" data-id="${esc(s.id ?? '')}">
        <div class="pf-head"><h2>${s.id ? `Sửa nhà cung cấp #${esc(s.id)}` : 'Thêm nhà cung cấp'}</h2>
            <button type="button" class="pf-close js-modal-close">&times;</button></div>
        <div class="pf-grid">
            ${field('Tên nhà cung cấp *', 'name', s.name, 'required', 'pf-full')}
            ${field('Người liên hệ', 'contactPerson', s.contactPerson)}
            ${field('Mã số thuế', 'taxCode', s.taxCode)}
            ${field('Số điện thoại *', 'phoneNo', s.phoneNo, 'type="tel" required pattern="[0-9 +.]{8,15}" title="8-15 ký tự: số, khoảng trắng, + hoặc ."')}
            ${field('Email', 'email', s.email, 'type="email"')}
            ${field('Địa chỉ', 'address', s.address, '', 'pf-full')}
            <label class="pf-field"><span>Trạng thái</span>
                <select name="status">
                    ${Object.values(STATUS).map(v => `<option value="${v}"${v === st ? ' selected' : ''}>${v}</option>`).join('')}
                </select></label>
            ${field('Giá trị nhập tháng này (đ)', 'monthlyImport', s.monthlyImport ?? 0, 'type="number" min="0"')}
            ${field('Công nợ cần trả (đ)', 'debt', s.debt ?? 0, 'type="number" min="0"')}
            <label class="pf-field pf-full"><span>Ghi chú</span><textarea name="note" rows="3">${esc(s.note)}</textarea></label>
        </div>
        <p class="pf-error"></p>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Hủy</button>
            <button type="submit" class="pf-btn pf-btn--primary pf-submit">Xác nhận</button>
        </div>
    </form>`
}

function viewHtml(s) {
    const row = (k, v) => `<tr><th>${k}</th><td>${esc(v) || '—'}</td></tr>`
    return `
    <div class="product-view">
        <div class="pf-head"><h2>${esc(s.name)}</h2><button type="button" class="pf-close js-modal-close">&times;</button></div>
        <table class="pv-table">
            ${row('Mã nhà cung cấp', s.id)}
            ${row('Người liên hệ', s.contactPerson)}
            ${row('Mã số thuế', s.taxCode)}
            ${row('Số điện thoại', s.phoneNo)}
            ${row('Email', s.email)}
            ${row('Địa chỉ', s.address)}
            ${row('Trạng thái', getStatus(s))}
            ${row('Giá trị nhập tháng này', formatMoney(s.monthlyImport))}
            ${row('Công nợ cần trả', formatMoney(s.debt))}
            ${row('Ghi chú', s.note)}
        </table>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Đóng</button>
            <button type="button" class="pf-btn pf-btn--primary js-edit-from-view" data-id="${esc(s.id)}">Sửa</button>
        </div>
    </div>`
}

const digits = v => String(v ?? '').replace(/\D/g, '')

async function save(form) {
    const fd = new FormData(form)
    const id = form.dataset.id
    const list = getState().products || []

    const fields = {
        name: fd.get('name').trim(),
        contactPerson: fd.get('contactPerson').trim(),
        taxCode: fd.get('taxCode').trim(),
        phoneNo: fd.get('phoneNo').trim(),
        email: fd.get('email').trim(),
        address: fd.get('address').trim(),
        status: fd.get('status'),
        monthlyImport: Number(fd.get('monthlyImport')) || 0,
        debt: Number(fd.get('debt')) || 0,
        note: fd.get('note').trim()
    }

    // không cho trùng số điện thoại / email với nhà cung cấp khác
    const others = list.filter(s => String(s.id) !== id)
    if (others.some(s => digits(s.phoneNo) === digits(fields.phoneNo))) throw new Error('Số điện thoại đã tồn tại')
    if (fields.email && others.some(s => String(s.email ?? '').toLowerCase() === fields.email.toLowerCase()))
        throw new Error('Email đã tồn tại')

    if (id) {
        // PUT thay thế toàn bộ => giữ lại các field cũ không có trong form
        const saved = await updateData(BASE_URL, SUPPLIER_API, id, { ...findSupplier(id), ...fields })
        dispatch('upsertProduct', saved)
        closeModal()
    } else {
        const saved = await addData(BASE_URL, SUPPLIER_API, { id: nextId(list), ...fields })
        dispatch('upsertProduct', saved)
        closeModal()
        // nhà cung cấp mới nằm cuối danh sách -> bỏ lọc và nhảy tới trang cuối
        navigate({ page: Math.ceil(getState().products.length / PAGE_SIZE) }, { reset: true })
    }
}

// "Xóa" chỉ đổi trạng thái sang Ngừng hợp tác (dữ liệu vẫn giữ); muốn hợp tác lại thì sửa trạng thái trong form
async function stopSupplier(s) {
    if (getStatus(s) === STATUS.stopped) return alert(`"${s.name}" đã ngừng hợp tác rồi.`)
    if (!confirm(`Ngừng hợp tác với "${s.name}"?`)) return
    let saved
    try {
        saved = await patchData(BASE_URL, SUPPLIER_API, s.id, { status: STATUS.stopped })
    } catch (err) {
        return alert('Không cập nhật được: ' + err.message)
    }
    dispatch('upsertProduct', { ...s, ...saved })
}

function initSupplierModal() {
    document.querySelector('.add-new').addEventListener('click', () => openModal(formHtml()))

    // dùng delegation vì bảng bị render lại liên tục
    document.querySelector('.list-info').addEventListener('click', e => {
        const b = e.target.closest('.js-edit, .js-see-info, .js-remove')
        if (!b) return
        e.preventDefault()
        const s = findSupplier(b.dataset.id)
        if (!s) return
        if (b.matches('.js-edit')) openModal(formHtml(s))
        else if (b.matches('.js-see-info')) openModal(viewHtml(s))
        else stopSupplier(s)
    })

    box.addEventListener('click', e => {
        if (e.target.closest('.js-modal-close')) return closeModal()
        const edit = e.target.closest('.js-edit-from-view')
        if (edit) openModal(formHtml(findSupplier(edit.dataset.id)))
    })

    box.addEventListener('submit', async e => {
        const form = e.target.closest('.product-form')
        if (!form) return
        e.preventDefault()
        const b = form.querySelector('.pf-submit'), err = form.querySelector('.pf-error')
        b.disabled = true
        err.textContent = ''
        try { await save(form) }
        catch (ex) { err.textContent = 'Không lưu được: ' + ex.message; b.disabled = false }
    })

    viewport.addEventListener('mousedown', e => { if (e.target === viewport) closeModal() })
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal() })
}

/* =====================================================================
 * 3. KHỞI CHẠY
 * ===================================================================== */
const listApi = [SUPPLIER_API]

initFilters()
initSupplierModal()

function renderProduct(list) {
    const products = Object.values(list).find(v => Array.isArray(v)) || [];

    dispatch('addProducts', products.flat())
    attach(SupplierManagement, '.supplier-list')
    attach(pagination, '.pagination-list')
    attach(totalCount, '.js-inventory-alert')
    attach(importValue, '.js-out-of-stock')
    attach(debtTotal, '.js-cease-business-operations')
    const infoText = i => document.querySelectorAll('.header-info__manager')[i].querySelector('.info-text')
    attach(activeCount, infoText(3))    // ô "ĐANG HỢP TÁC"
    attach(stoppedCount, infoText(4))   // ô "NGỪNG HỢP TÁC"
}

getData(BASE_URL, ...listApi).then(data => renderProduct(data));