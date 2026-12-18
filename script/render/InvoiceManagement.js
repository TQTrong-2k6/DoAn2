import BASE_URL from '../config.js'
import getData, { addData, updateData, patchData } from "../fetch.js";
import { attach, connect } from "../store.js";
import InvoiceManagement, {
    pagination, pendingCount, totalCount,
    PAGE_SIZE, STATUS, ACTIONS, actionsOf, STATUS_CLASS, esc, fmt, getPayment, parseQuery, newId, fmtDateTime
} from "../component/InvoiceManagement.js"

const BILL_API = 'bill'
// Các bảng sản phẩm trong json-server (trùng với field "table" của item) dùng để gợi ý khi tạo hóa đơn
const PRODUCT_TABLES = ['computerComponents', 'pcMini', 'pcGaming', 'screen']
const getState = connect()(state => state)
const findBill = id => (getState().products || []).find(b => String(b.id) === String(id))
let catalog = []                           // sản phẩm trong kho (để gợi ý tên + đơn giá)

/* =====================================================================
 * 1. LỌC / TÌM KIẾM / PHÂN TRANG: đổi URL -> dispatch('setQuery')
 * ===================================================================== */
// Hai ô select trong .filter: [0] = trạng thái hóa đơn, [1] = phương thức thanh toán
const filterSelects = () => [...document.querySelectorAll('.filter-list select')]
const FILTER_KEYS = ['status', 'payment']

// Ô thống kê: [0] "Hóa đơn chờ xác nhận" -> lọc chờ xác nhận, [1] "Tổng hóa đơn" -> bỏ lọc
const STAT_CARDS = [STATUS.pending, '']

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

function initFilters() {
    // ô lọc trạng thái: dựng đủ 5 trạng thái, không cần sửa HTML
    filterSelects()[0].innerHTML = `<option value="">Tất cả hóa đơn</option>` +
        Object.values(STATUS).map(s => `<option value="${s}">${s}</option>`).join('')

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
 * 2. ĐỔI TRẠNG THÁI: xác nhận / từ chối / vận chuyển / giao thành công
 * ===================================================================== */
// nút -> [trạng thái mới, câu hỏi xác nhận (nếu cần)]
const TRANSITIONS = {
    confirm:   [STATUS.confirmed],
    remove:    [STATUS.cancelled, 'Từ chối hóa đơn'],
    transport: [STATUS.shipping],
    delivered: [STATUS.delivered, 'Xác nhận đã giao hàng thành công cho hóa đơn']
}

async function changeStatus(bill, action) {
    const [next, ask] = TRANSITIONS[action]
    if (!actionsOf(bill).includes(action)) return alert(`Hóa đơn ${bill.id} đang "${bill.status}", không thể thực hiện thao tác này.`)
    if (ask && !confirm(`${ask} ${bill.id}?`)) return
    let saved
    try {
        saved = await patchData(BASE_URL, BILL_API, bill.id, { status: next })
    } catch (err) {
        return alert('Không cập nhật được: ' + err.message)
    }
    dispatch('upsertProduct', { ...bill, ...saved })
}

/* =====================================================================
 * 3. TẠO / SỬA / XEM hóa đơn (modal trong .fancybox__viewport)
 * ===================================================================== */
const viewport = document.querySelector('.fancybox__viewport')
const box = viewport.querySelector('.view-edit')

const openModal = content => { box.innerHTML = content; viewport.classList.remove('hidden'); document.body.style.overflow = 'hidden' }
const closeModal = () => { viewport.classList.add('hidden'); box.innerHTML = ''; document.body.style.overflow = '' }

const field = (label, name, value = '', attrs = '', cls = '') =>
    `<label class="pf-field ${cls}"><span>${label}</span><input name="${name}" value="${esc(value)}" ${attrs}></label>`

function paymentSelect(current = '') {
    const list = [...(filterSelects()[1]?.options || [])].map(o => o.value).filter(Boolean)
    if (current && !list.includes(current)) list.push(current)
    return `<label class="pf-field"><span>Phương thức thanh toán *</span>
        <select name="paymentMethod" required><option value="">-- Chọn --</option>
        ${list.map(p => `<option value="${esc(p)}"${p === current ? ' selected' : ''}>${esc(p)}</option>`).join('')}
        </select></label>`
}

// Một dòng sản phẩm trong hóa đơn.
// data-idx = vị trí trong hóa đơn cũ (để giữ lại id, table, image, guarantee...); data-meta = thông tin lấy từ kho khi chọn sản phẩm khác
const itemRow = (it = {}, idx = '') => `
    <div class="pf-item" data-idx="${idx}" data-idx0="${idx}" data-name0="${esc(it.name)}" data-meta="">
        <input class="pf-item-name" list="pf-products" value="${esc(it.name)}" placeholder="Tên sản phẩm" required>
        <input class="pf-item-qty" type="number" min="1" step="1" value="${esc(it.quantity ?? 1)}" required title="Số lượng">
        <input class="pf-item-price" type="number" min="0" value="${it.price != null ? Math.round(it.price) : ''}" placeholder="Đơn giá" required title="Đơn giá">
        <button type="button" class="js-remove-item" title="Bỏ dòng này">&times;</button>
    </div>`

const calcTotal = root => [...root.querySelectorAll('.pf-item')].reduce((t, row) =>
    t + (Number(row.querySelector('.pf-item-qty').value) || 0) * (Number(row.querySelector('.pf-item-price').value) || 0), 0)

const updateTotal = () => { const el = box.querySelector('.pf-total'); if (el) el.textContent = fmt(calcTotal(box)) }

function formHtml(b = {}) {
    const c = b.customer || {}
    const items = b.items?.length ? b.items : [{}]
    return `
    <form class="product-form" data-id="${esc(b.id ?? '')}">
        <div class="pf-head"><h2>${b.id ? `Sửa hóa đơn ${esc(b.id)}` : 'Tạo hóa đơn'}</h2>
            <button type="button" class="pf-close js-modal-close">&times;</button></div>
        <div class="pf-grid">
            ${field('Tên khách hàng *', 'name', c.name, 'required')}
            ${field('Số điện thoại *', 'mobile', c.mobile, 'type="tel" required pattern="[0-9 +.]{8,15}" title="8-15 ký tự: số, khoảng trắng, + hoặc ."')}
            ${field('Email', 'email', c.email, 'type="email"')}
            ${paymentSelect(getPayment(b))}
            ${field('Địa chỉ giao hàng', 'address', c.address, '', 'pf-full')}
            ${field('Tỉnh / Thành phố', 'province', c.province)}
            ${field('Quận / Huyện', 'district', c.district)}
            <label class="pf-field pf-full"><span>Ghi chú của khách</span><textarea name="note" rows="2">${esc(c.note)}</textarea></label>
            <div class="pf-field pf-full">
                <span>Sản phẩm * <small>(gõ tên để chọn từ kho: tự điền đơn giá)</small></span>
                <datalist id="pf-products">${[...new Set(catalog.map(p => p.name))].map(n => `<option value="${esc(n)}">`).join('')}</datalist>
                <div class="pf-items-head"><span>Tên sản phẩm</span><span>SL</span><span>Đơn giá (đ)</span><span></span></div>
                <div class="pf-items">${items.map((it, i) => itemRow(it, b.items?.length ? i : '')).join('')}</div>
                <button type="button" class="pf-btn js-add-item">+ Thêm sản phẩm</button>
                <div class="pf-total-row">Tổng tiền: <strong class="pf-total">${fmt(items.reduce((t, i) => t + (Number(i.quantity) || 0) * (Number(i.price) || 0), 0) || b.total || 0)}</strong></div>
            </div>
        </div>
        <p class="pf-error"></p>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Hủy</button>
            <button type="submit" class="pf-btn pf-btn--primary pf-submit">Xác nhận</button>
        </div>
    </form>`
}

function viewHtml(b) {
    const c = b.customer || {}
    const row = (k, v) => `<tr><th>${k}</th><td>${v || '—'}</td></tr>`
    return `
    <div class="product-view">
        <div class="pf-head"><h2>Hóa đơn ${esc(b.id)}</h2><button type="button" class="pf-close js-modal-close">&times;</button></div>
        <table class="pv-table">
            ${row('Thời gian', esc(fmtDateTime(b.createdAt)))}
            ${row('Trạng thái', `<span class="status ${STATUS_CLASS[b.status] || ''}">${esc(b.status)}</span>`)}
            ${row('Khách hàng', esc(c.name))}
            ${row('Số điện thoại', esc(c.mobile))}
            ${row('Email', esc(c.email))}
            ${row('Địa chỉ giao hàng', esc(c.address))}
            ${row('Tỉnh / Thành phố', esc(c.province))}
            ${row('Quận / Huyện', esc(c.district))}
            ${row('Ghi chú của khách', esc(c.note))}
            ${row('Thanh toán', esc(getPayment(b)))}
        </table>
        <h4>Sản phẩm</h4>
        <table class="pv-table pv-items">
            <colgroup><col><col style="width: 60px"><col style="width: 130px"><col style="width: 140px"></colgroup>
            <tr><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr>
            ${(b.items || []).map(i => `<tr><td><div class="pv-name">${i.image ? `<img class="pv-thumb" src="${esc(i.image)}" alt="">` : ''}<span>${esc(i.name)}</span></div></td><td>${esc(i.quantity)}</td>
                <td>${i.price != null ? fmt(i.price) : '—'}</td><td>${i.price != null ? fmt(i.price * i.quantity) : '—'}</td></tr>`).join('')}
            <tr class="pv-sum"><th colspan="3">Tổng tiền</th><td><strong>${fmt(b.total)}</strong></td></tr>
        </table>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Đóng</button>
            ${actionsOf(b).includes('edit') ? `<button type="button" class="pf-btn pf-btn--primary js-edit-from-view" data-id="${esc(b.id)}">Sửa</button>` : ''}
        </div>
    </div>`
}

async function save(form) {
    const fd = new FormData(form)
    const id = form.dataset.id
    const old = id ? findBill(id) : null
    if (id && !old) throw new Error('Không tìm thấy hóa đơn')
    if (old && !actionsOf(old).includes('edit')) throw new Error(`Hóa đơn đang "${old.status}", không thể sửa`)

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
    if (!items.length) throw new Error('Hóa đơn cần ít nhất 1 sản phẩm')

    const fields = {
        customer: {
            ...(old?.customer || {}),
            name: fd.get('name').trim(),
            mobile: fd.get('mobile').trim(),
            email: fd.get('email').trim(),
            address: fd.get('address').trim(),
            province: fd.get('province').trim(),
            district: fd.get('district').trim(),
            note: fd.get('note').trim()
        },
        paymentMethod: fd.get('paymentMethod'),
        items,
        total: Math.round(items.reduce((t, i) => t + i.quantity * i.price, 0))
    }

    if (id) {
        // PUT thay thế toàn bộ => giữ lại các field cũ (id, createdAt, status...)
        const saved = await updateData(BASE_URL, BILL_API, id, { ...old, ...fields })
        dispatch('upsertProduct', saved)
        closeModal()
    } else {
        const saved = await addData(BASE_URL, BILL_API, {
            id: newId(), createdAt: new Date().toISOString(), ...fields, status: STATUS.pending
        })
        dispatch('upsertProduct', saved)
        closeModal()
        // hóa đơn mới nằm cuối danh sách -> bỏ lọc và nhảy tới trang cuối
        navigate({ page: Math.ceil(getState().products.length / PAGE_SIZE) }, { reset: true })
    }
}

function initBillModal() {
    document.querySelector('.add-new').addEventListener('click', () => openModal(formHtml()))

    // dùng delegation vì bảng bị render lại liên tục
    document.querySelector('.list-info').addEventListener('click', e => {
        const b = e.target.closest('.js-confirm, .js-edit, .js-see-info, .js-see-transport, .js-delivered, .js-remove')
        if (!b) return
        e.preventDefault()
        const bill = findBill(b.dataset.id)
        if (!bill) return
        if (b.matches('.js-edit')) {
            if (!actionsOf(bill).includes('edit')) return alert(`Hóa đơn đang "${bill.status}", không thể sửa.`)
            openModal(formHtml(bill))
        }
        else if (b.matches('.js-see-info')) openModal(viewHtml(bill))
        else if (b.matches('.js-confirm')) changeStatus(bill, 'confirm')
        else if (b.matches('.js-see-transport')) changeStatus(bill, 'transport')
        else if (b.matches('.js-delivered')) changeStatus(bill, 'delivered')
        else changeStatus(bill, 'remove')
    })

    box.addEventListener('click', e => {
        if (e.target.closest('.js-modal-close')) return closeModal()
        const edit = e.target.closest('.js-edit-from-view')
        if (edit) return openModal(formHtml(findBill(edit.dataset.id)))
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

    // chọn tên sản phẩm có trong kho -> tự điền đơn giá (đã trừ giảm giá) + id/table/ảnh/bảo hành; đổi số lượng/đơn giá -> tính lại tổng tiền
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
const listApi = [BILL_API]

initFilters()
initBillModal()

// danh sách sản phẩm (nhiều bảng) chỉ để gợi ý; bảng nào lỗi thì bỏ qua, vẫn nhập tay được
Promise.all(PRODUCT_TABLES.map(table =>
    getData(BASE_URL, table).then(d => (Array.isArray(d[table]) ? d[table] : []).map(p => ({
        id: p.id,
        table,
        name: p.name,
        price: Math.round((Number(p.price) || 0) * (1 - (Number(p.sale) || 0))),   // giá sau giảm, giống giá trong giỏ hàng
        image: p.imageList?.[0] ?? p.image ?? '',
        guarantee: p.guarantee
    }))).catch(() => [])
)).then(lists => { catalog = lists.flat() })

function renderInvoice(list) {
    const listInvoid = Object.values(list).find(v => Array.isArray(v)) || [];

    dispatch('addProducts', listInvoid.flat())
    attach(InvoiceManagement, '.manager-invoice')
    attach(pagination, '.pagination-list')
    attach(pendingCount, '.js-inventory-alert')
    attach(totalCount, '.js-out-of-stock')
}

getData(BASE_URL, ...listApi).then(data => renderInvoice(data));