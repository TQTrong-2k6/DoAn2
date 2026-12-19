import BASE_URL from '../config.js'
import getData, { addData, updateData, patchData } from "../fetch.js";
import { attach, connect } from "../store.js";
import InboundManagement, {
    pagination, pendingCount, totalCount,
    PAGE_SIZE, STATUS, PAYMENT_METHODS, actionsOf, STATUS_CLASS, esc, fmt, fmtDateTime, getPayment, parseQuery, nextId
} from "../component/InboundManagement.js"

const STOCKIN_API = 'stockIn'
const SUPPLIER_API = 'supplierManagement'
// Các bảng sản phẩm trong json-server (trùng với field "table" của item) dùng để gợi ý khi tạo phiếu nhập
const PRODUCT_TABLES = ['computerComponents', 'pcMini', 'pcGaming', 'pcOffice', 'screen']

const getState = connect()(state => state)
const findReceipt = id => (getState().products || []).find(r => String(r.id) === String(id))
let catalog = []     // sản phẩm trong kho (để gợi ý tên + đơn giá)
let suppliers = []   // danh sách nhà cung cấp

/* =====================================================================
 * 1. LỌC / TÌM KIẾM / PHÂN TRANG: đổi URL -> dispatch('setQuery')
 * ===================================================================== */
// Ba ô select trong .filter: [0] = trạng thái, [1] = thanh toán, [2] = nhà cung cấp
const filterSelects = () => [...document.querySelectorAll('.filter-list select')]
const FILTER_KEYS = ['status', 'payment', 'supplier']

// Ô thống kê: [0] "chờ xác nhận" -> lọc, [1] "Tổng hóa đơn" -> bỏ lọc
const STAT_CARDS = [STATUS.pending, '']

const optionsHtml = (placeholder, values) =>
    `<option value="">${placeholder}</option>` + values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')

function syncControls() {
    const f = parseQuery()
    filterSelects().forEach((sel, i) => { sel.value = f[FILTER_KEYS[i]] ?? '' })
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

// Ô lọc nhà cung cấp: danh sách nhà cung cấp + các nhà cung cấp đã có trong phiếu nhập
function renderSupplierFilter() {
    const names = new Set([...suppliers.map(s => s.name), ...(getState().products || []).map(r => r.supplier)])
    filterSelects()[2].innerHTML = optionsHtml('Nhà cung cấp', [...names].filter(Boolean))
    syncControls()   // chọn lại giá trị theo URL sau khi đã có option
}

function initFilters() {
    // ô lọc trạng thái + thanh toán: dựng trong JS, không cần sửa HTML
    const [statusSel, paymentSel] = filterSelects()
    statusSel.innerHTML = optionsHtml('Tất cả hóa đơn', Object.values(STATUS))
    paymentSel.innerHTML = optionsHtml('Phương thức thanh toán', PAYMENT_METHODS)

    filterSelects().forEach((sel, i) =>
        sel.addEventListener('change', e => navigate({ [FILTER_KEYS[i]]: e.target.value, page: null })))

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

    // Click ô thống kê -> lọc (click lần nữa để bỏ lọc)
    document.querySelectorAll('.header-info__manager').forEach((card, i) => {
        const status = STAT_CARDS[i]
        if (status === undefined) return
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
 * 2. ĐỔI TRẠNG THÁI: NCC xác nhận / kiểm hàng / nhập kho / hủy phiếu
 * ===================================================================== */
// nút -> [trạng thái mới, câu hỏi xác nhận (nếu cần)]
const TRANSITIONS = {
    confirm: [STATUS.confirmed],
    inspect: [STATUS.inspecting],
    stockin: [STATUS.stocked, 'Xác nhận đã nhập kho phiếu'],
    remove:  [STATUS.cancelled, 'Hủy phiếu nhập']
}

async function changeStatus(receipt, action) {
    const [next, ask] = TRANSITIONS[action]
    if (!actionsOf(receipt).includes(action)) return alert(`Phiếu ${receipt.id} đang "${receipt.status}", không thể thực hiện thao tác này.`)
    if (ask && !confirm(`${ask} ${receipt.id}?`)) return
    let saved
    try {
        saved = await patchData(BASE_URL, STOCKIN_API, receipt.id, { status: next })
    } catch (err) {
        return alert('Không cập nhật được: ' + err.message)
    }
    dispatch('upsertProduct', { ...receipt, ...saved })
}

/* =====================================================================
 * 3. TẠO / SỬA / XEM phiếu nhập (modal trong .fancybox__viewport)
 * ===================================================================== */
const viewport = document.querySelector('.fancybox__viewport')
const box = viewport.querySelector('.view-edit')

const openModal = content => { box.innerHTML = content; viewport.classList.remove('hidden'); document.body.style.overflow = 'hidden' }
const closeModal = () => { viewport.classList.add('hidden'); box.innerHTML = ''; document.body.style.overflow = '' }

const field = (label, name, value = '', attrs = '', cls = '') =>
    `<label class="pf-field ${cls}"><span>${label}</span><input name="${name}" value="${esc(value)}" ${attrs}></label>`

const selectField = (label, name, list, current = '') => {
    const opts = [...list]
    if (current && !opts.includes(current)) opts.push(current)
    return `<label class="pf-field"><span>${label}</span>
        <select name="${name}" required><option value="">-- Chọn --</option>
        ${opts.map(o => `<option value="${esc(o)}"${o === current ? ' selected' : ''}>${esc(o)}</option>`).join('')}
        </select></label>`
}

// nhớ tên người lập phiếu lần trước cho đỡ phải gõ lại
const loadEmpl = () => { try { return localStorage.getItem('inbound:emplName') || '' } catch { return '' } }
const saveEmpl = v => { try { localStorage.setItem('inbound:emplName', v) } catch { /* bỏ qua */ } }

// Một dòng sản phẩm trong phiếu nhập.
// data-idx = vị trí trong phiếu cũ (để giữ lại id, table, image, guarantee...); data-meta = thông tin lấy từ kho khi chọn sản phẩm khác
const itemRow = (it = {}, idx = '') => `
    <div class="pf-item" data-idx="${idx}" data-idx0="${idx}" data-name0="${esc(it.name)}" data-meta="">
        <input class="pf-item-name" list="pf-products" value="${esc(it.name)}" placeholder="Tên sản phẩm" required>
        <input class="pf-item-qty" type="number" min="1" step="1" value="${esc(it.quantity ?? 1)}" required title="Số lượng">
        <input class="pf-item-price" type="number" min="0" value="${it.price != null ? Math.round(it.price) : ''}" placeholder="Giá nhập" required title="Giá nhập">
        <button type="button" class="js-remove-item" title="Bỏ dòng này">&times;</button>
    </div>`

const calcTotal = root => [...root.querySelectorAll('.pf-item')].reduce((t, row) =>
    t + (Number(row.querySelector('.pf-item-qty').value) || 0) * (Number(row.querySelector('.pf-item-price').value) || 0), 0)
const calcQuantity = root => [...root.querySelectorAll('.pf-item')].reduce((t, row) =>
    t + (Number(row.querySelector('.pf-item-qty').value) || 0), 0)

const updateTotal = () => {
    const t = box.querySelector('.pf-total'), q = box.querySelector('.pf-quantity')
    if (t) t.textContent = fmt(calcTotal(box))
    if (q) q.textContent = calcQuantity(box)
}

function formHtml(r = {}) {
    const items = r.items?.length ? r.items : [{}]
    const activeSuppliers = suppliers.filter(s => s.status !== 'Ngừng hợp tác').map(s => s.name)
    return `
    <form class="product-form" data-id="${esc(r.id ?? '')}">
        <div class="pf-head"><h2>${r.id ? `Sửa phiếu nhập ${esc(r.id)}` : 'Tạo phiếu nhập'}</h2>
            <button type="button" class="pf-close js-modal-close">&times;</button></div>
        <div class="pf-grid">
            ${selectField('Nhà cung cấp *', 'supplier', activeSuppliers, r.supplier)}
            ${field('Người lập phiếu *', 'emplName', r.emplName ?? loadEmpl(), 'required')}
            ${selectField('Phương thức thanh toán *', 'paymentMethod', PAYMENT_METHODS, getPayment(r))}
            <label class="pf-field pf-full"><span>Ghi chú</span><textarea name="note" rows="2">${esc(r.note)}</textarea></label>
            <div class="pf-field pf-full">
                <span>Sản phẩm nhập * <small>(gõ tên để chọn từ kho: tự điền giá, có thể sửa lại thành giá nhập)</small></span>
                <datalist id="pf-products">${[...new Set(catalog.map(p => p.name))].map(n => `<option value="${esc(n)}">`).join('')}</datalist>
                <div class="pf-items-head"><span>Tên sản phẩm</span><span>SL</span><span>Giá nhập (đ)</span><span></span></div>
                <div class="pf-items">${items.map((it, i) => itemRow(it, r.items?.length ? i : '')).join('')}</div>
                <button type="button" class="pf-btn js-add-item">+ Thêm sản phẩm</button>
                <div class="pf-total-row">Tổng số lượng: <strong class="pf-quantity">${items.reduce((t, i) => t + (Number(i.quantity) || 0), 0)}</strong>
                    &nbsp;|&nbsp; Tổng tiền: <strong class="pf-total">${fmt(items.reduce((t, i) => t + (Number(i.quantity) || 0) * (Number(i.price) || 0), 0) || r.total || 0)}</strong></div>
            </div>
        </div>
        <p class="pf-error"></p>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Hủy</button>
            <button type="submit" class="pf-btn pf-btn--primary pf-submit">Xác nhận</button>
        </div>
    </form>`
}

function viewHtml(r) {
    const row = (k, v) => `<tr><th>${k}</th><td>${v || '—'}</td></tr>`
    return `
    <div class="product-view">
        <div class="pf-head"><h2>Phiếu nhập ${esc(r.id)}</h2><button type="button" class="pf-close js-modal-close">&times;</button></div>
        <table class="pv-table">
            ${row('Thời gian lập', esc(fmtDateTime(r.createdAt)))}
            ${row('Trạng thái', `<span class="status ${STATUS_CLASS[r.status] || ''}">${esc(r.status)}</span>`)}
            ${row('Nhà cung cấp', esc(r.supplier))}
            ${row('Người lập phiếu', esc(r.emplName))}
            ${row('Thanh toán', esc(getPayment(r)))}
            ${row('Ghi chú', esc(r.note))}
        </table>
        <h4>Sản phẩm nhập</h4>
        <table class="pv-table pv-items">
            <colgroup><col><col style="width: 60px"><col style="width: 130px"><col style="width: 140px"></colgroup>
            <tr><th>Sản phẩm</th><th>SL</th><th>Giá nhập</th><th>Thành tiền</th></tr>
            ${(r.items || []).map(i => `<tr><td><div class="pv-name">${i.image ? `<img class="pv-thumb" src="${esc(i.image)}" alt="">` : ''}<span>${esc(i.name)}</span></div></td>
                <td>${esc(i.quantity)}</td>
                <td>${i.price != null ? fmt(i.price) : '—'}</td><td>${i.price != null ? fmt(i.price * i.quantity) : '—'}</td></tr>`).join('')}
            <tr class="pv-sum"><th colspan="3">Tổng số lượng</th><td>${esc(r.totalQuantity)}</td></tr>
            <tr class="pv-sum"><th colspan="3">Tổng tiền</th><td><strong>${fmt(r.total)}</strong></td></tr>
        </table>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Đóng</button>
            ${actionsOf(r).includes('edit') ? `<button type="button" class="pf-btn pf-btn--primary js-edit-from-view" data-id="${esc(r.id)}">Sửa</button>` : ''}
        </div>
    </div>`
}

async function save(form) {
    const fd = new FormData(form)
    const id = form.dataset.id
    const old = id ? findReceipt(id) : null
    if (id && !old) throw new Error('Không tìm thấy phiếu nhập')
    if (old && !actionsOf(old).includes('edit')) throw new Error(`Phiếu đang "${old.status}", không thể sửa`)

    const items = [...form.querySelectorAll('.pf-item')].map(row => {
        const idx = row.dataset.idx
        const base = idx !== '' ? { ...(old?.items?.[Number(idx)] || {}) } : {}
        return {
            ...base,
            ...(row.dataset.meta ? JSON.parse(row.dataset.meta) : {}),
            name: row.querySelector('.pf-item-name').value.trim(),
            quantity: Number(row.querySelector('.pf-item-qty').value),
            price: Number(row.querySelector('.pf-item-price').value)
        }
    }).filter(i => i.name)
    if (!items.length) throw new Error('Phiếu nhập cần ít nhất 1 sản phẩm')

    const fields = {
        supplier: fd.get('supplier'),
        emplName: fd.get('emplName').trim(),
        paymentMethod: fd.get('paymentMethod'),
        note: fd.get('note').trim(),
        items,
        total: Math.round(items.reduce((t, i) => t + i.quantity * i.price, 0)),
        totalQuantity: items.reduce((t, i) => t + i.quantity, 0)
    }

    if (id) {
        // PUT thay thế toàn bộ => giữ lại các field cũ (id, createdAt, status...)
        const saved = await updateData(BASE_URL, STOCKIN_API, id, { ...old, ...fields })
        dispatch('upsertProduct', saved)
        closeModal()
    } else {
        const list = getState().products || []
        const saved = await addData(BASE_URL, STOCKIN_API, {
            id: nextId(list), createdAt: new Date().toISOString(), ...fields, status: STATUS.pending
        })
        dispatch('upsertProduct', saved)
        closeModal()
        // phiếu mới nằm cuối danh sách -> bỏ lọc và nhảy tới trang cuối
        navigate({ page: Math.ceil(getState().products.length / PAGE_SIZE) }, { reset: true })
    }
    saveEmpl(fields.emplName)
}

function initInboundModal() {
    document.querySelector('.add-new').addEventListener('click', () => openModal(formHtml()))

    // dùng delegation vì bảng bị render lại liên tục
    document.querySelector('.list-info').addEventListener('click', e => {
        const b = e.target.closest('.js-confirm, .js-edit, .js-see-info, .js-inspect, .js-stock-in, .js-remove')
        if (!b) return
        e.preventDefault()
        const r = findReceipt(b.dataset.id)
        if (!r) return
        if (b.matches('.js-edit')) {
            if (!actionsOf(r).includes('edit')) return alert(`Phiếu đang "${r.status}", không thể sửa.`)
            openModal(formHtml(r))
        }
        else if (b.matches('.js-see-info')) openModal(viewHtml(r))
        else if (b.matches('.js-confirm')) changeStatus(r, 'confirm')
        else if (b.matches('.js-inspect')) changeStatus(r, 'inspect')
        else if (b.matches('.js-stock-in')) changeStatus(r, 'stockin')
        else changeStatus(r, 'remove')
    })

    box.addEventListener('click', e => {
        if (e.target.closest('.js-modal-close')) return closeModal()
        const edit = e.target.closest('.js-edit-from-view')
        if (edit) return openModal(formHtml(findReceipt(edit.dataset.id)))
        if (e.target.closest('.js-add-item')) {
            box.querySelector('.pf-items').insertAdjacentHTML('beforeend', itemRow())
            return updateTotal()
        }
        const rm = e.target.closest('.js-remove-item')
        if (rm) {
            if (box.querySelectorAll('.pf-item').length > 1) rm.closest('.pf-item').remove()
            updateTotal()
        }
    })

    // chọn tên sản phẩm có trong kho -> tự điền giá + id/table/ảnh/bảo hành; đổi số lượng/giá -> tính lại tổng
    box.addEventListener('input', e => {
        const row = e.target.closest('.pf-item')
        if (!row) return
        if (e.target.matches('.pf-item-name')) {
            const name = e.target.value
            const p = catalog.find(x => x.name === name)
            if (name === row.dataset.name0) {            // gõ lại đúng tên cũ -> dùng lại item gốc
                row.dataset.idx = row.dataset.idx0
                row.dataset.meta = ''
            } else {                                      // đổi sang sản phẩm khác -> không kế thừa id/ảnh của item cũ
                row.dataset.idx = ''
                row.dataset.meta = p ? JSON.stringify({ id: p.id, table: p.table, image: p.image, guarantee: p.guarantee }) : ''
            }
            if (p) row.querySelector('.pf-item-price').value = p.price
        }
        updateTotal()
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
 * 4. KHỞI CHẠY
 * ===================================================================== */
const listApi = [STOCKIN_API]

initFilters()
initInboundModal()

// danh sách sản phẩm (nhiều bảng) chỉ để gợi ý; bảng nào lỗi thì bỏ qua, vẫn nhập tay được
Promise.all(PRODUCT_TABLES.map(table =>
    getData(BASE_URL, table).then(d => (Array.isArray(d[table]) ? d[table] : []).map(p => ({
        id: p.id,
        table,
        name: p.name,
        price: Math.round((Number(p.price) || 0) * (1 - (Number(p.sale) || 0))),
        image: p.imageList?.[0] ?? p.image ?? '',
        guarantee: p.guarantee
    }))).catch(() => [])
)).then(lists => { catalog = lists.flat() })

function renderStockIn(list, supplierData) {
    const stockIn = Object.values(list).find(v => Array.isArray(v)) || [];
    suppliers = (Object.values(supplierData).find(v => Array.isArray(v)) || []).flat()

    dispatch('addProducts', stockIn.flat())
    renderSupplierFilter()
    attach(InboundManagement, '.manager-stockIn')
    attach(pagination, '.pagination-list')
    attach(pendingCount, '.js-inventory-alert')
    attach(totalCount, '.js-out-of-stock')
}

Promise.all([
    getData(BASE_URL, ...listApi),
    getData(BASE_URL, SUPPLIER_API).catch(() => ({}))   // không lấy được nhà cung cấp thì ô lọc chỉ có các NCC đã có trong phiếu
]).then(([data, supplierData]) => renderStockIn(data, supplierData));