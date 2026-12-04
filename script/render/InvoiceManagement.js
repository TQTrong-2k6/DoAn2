import BASE_URL from '../config.js'
import getData, { addData, updateData, patchData } from "../fetch.js";
import { attach, connect } from "../store.js";
import invoiceManagement, {
    pagination, lowStockCount, outOfStockCount, eolCount, inventoryValue,
    PAGE_SIZE, STATUS_LABEL, getStatus, formatPrice, esc, parseQuery
} from "../component/InvoiceManagement.js"

/* =====================================================================
 * 1. LỌC / TÌM KIẾM / PHÂN TRANG: đổi URL -> dispatch('setQuery')
 * ===================================================================== */

// Thứ tự 4 ô thống kê trên đầu trang -> giá trị ?stock= (ô thứ 4 không lọc)
const STAT_CARDS = ['low', 'out', 'eol', null]

const FILTERS = {
    category: '.filter-computer-components',
    brand: '.filter-brand',
    stock: '.filter-inventory',
    price: '.filter-price'
}

// Đồng bộ URL -> các ô select/ô tìm kiếm -> state (render lại bảng)
function syncControls() {
    const f = parseQuery()
    for (const [key, sel] of Object.entries(FILTERS)) {
        document.querySelector(sel).value = f[key]
    }
    document.querySelector('.textSeach').value = f.q
    document.querySelectorAll('.header-info__manager').forEach((card, i) =>
        card.classList.toggle('is-active', STAT_CARDS[i] === f.stock && !!f.stock))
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
    for (const [key, sel] of Object.entries(FILTERS)) {
        document.querySelector(sel).addEventListener('change', e =>
            navigate({ [key]: e.target.value, page: null }))
    }

    document.querySelector('.reset-filter').addEventListener('click', () => navigate({}, { reset: true }))

    // Click vào ô cảnh báo -> lọc theo tình trạng tương ứng (click lần nữa để bỏ lọc)
    document.querySelectorAll('.header-info__manager').forEach((card, i) => {
        const status = STAT_CARDS[i]
        if (!status) return
        card.classList.add('is-clickable')
        card.addEventListener('click', () => {
            const active = parseQuery().stock === status
            navigate({ stock: active ? '' : status, page: null })
            document.querySelector('.list-info').scrollIntoView({ behavior: 'smooth' })
        })
    })

    document.querySelector('.search').addEventListener('submit', e => {
        e.preventDefault()
        navigate({ q: document.querySelector('.textSeach').value.trim(), page: null })
    })

    document.querySelector('.pagination-list').addEventListener('click', e => {
        const btn = e.target.closest('.page-btn:not([disabled])')
        if (!btn) return
        navigate({ page: btn.dataset.page })
        document.querySelector('.list-info').scrollIntoView({ behavior: 'smooth' })
    })

    window.addEventListener('popstate', syncControls)
    syncControls() // khôi phục select theo URL khi reload
}

/* =====================================================================
 * 2. THÊM / SỬA / XEM / NGỪNG KINH DOANH (modal trong .fancybox__viewport)
 * ===================================================================== */

const COMPUTER_API = 'computerComponents'
const getState = connect()(state => state)
const findProduct = id => (getState().products || []).find(p => String(p.id) === String(id))

const viewport = document.querySelector('.fancybox__viewport')
const box = viewport.querySelector('.view-edit')

let pendingFiles = []   // danh sách ảnh mới chọn (cộng dồn qua nhiều lần chọn), chưa ghi xuống ổ đĩa
let previewUrls = []

function renderPreview() {
    previewUrls.forEach(URL.revokeObjectURL)
    previewUrls = pendingFiles.map(f => URL.createObjectURL(f))
    const preview = box.querySelector('.pf-preview')
    if (!preview) return
    preview.innerHTML = pendingFiles.map((f, i) => `
        <div class="pf-img" title="${esc(f.name)}"><img src="${previewUrls[i]}" alt="">
            <button type="button" class="js-remove-new" data-i="${i}">&times;</button></div>`).join('')
    box.querySelector('.pf-count').textContent = pendingFiles.length ? `Đã chọn ${pendingFiles.length} ảnh mới` : ''
}

const openModal = content => { pendingFiles = []; box.innerHTML = content; viewport.classList.remove('hidden'); document.body.style.overflow = 'hidden' }
const closeModal = () => { pendingFiles = []; viewport.classList.add('hidden'); box.innerHTML = ''; document.body.style.overflow = '' }

/* ---------- chuyển đổi text <-> object ---------- */
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean)

// "Key: giá trị" mỗi dòng; nhiều giá trị ngăn cách bằng " | " sẽ thành mảng
const toMap = s => Object.fromEntries(lines(s).map(l => {
    const i = l.indexOf(':')
    if (i < 0) return null
    const k = l.slice(0, i).trim(), v = l.slice(i + 1).trim()
    return [k, v.includes('|') ? v.split('|').map(x => x.trim()).filter(Boolean) : v]
}).filter(e => e && e[0]))

const fromMap = o => Object.entries(o || {})
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' | ') : v}`).join('\n')

/* ---------- giao diện ---------- */
const field = (label, name, value = '', attrs = '') =>
    `<label class="pf-field"><span>${label}</span><input name="${name}" value="${esc(value)}" ${attrs}></label>`

const area = (label, name, value = '', hint = '', rows = 4) =>
    `<label class="pf-field pf-full"><span>${label} ${hint ? `<small>${hint}</small>` : ''}</span><textarea name="${name}" rows="${rows}">${esc(value)}</textarea></label>`

const optionsOf = sel => [...document.querySelectorAll(`${sel} option`)].map(o => o.value).filter(Boolean)

function categorySelect(current = '') {
    const list = optionsOf('.filter-computer-components')
    if (current && !list.includes(current)) list.push(current)
    return `<label class="pf-field"><span>Danh mục</span>
        <select name="category" required><option value="">-- Chọn danh mục --</option>
        ${list.map(c => `<option value="${esc(c)}"${c === current ? ' selected' : ''}>${esc(c)}</option>`).join('')}
        </select></label>`
}

function formHtml(p = {}) {
    const brands = optionsOf('.filter-brand')
    return `
    <form class="product-form" data-id="${esc(p.id ?? '')}">
        <div class="pf-head"><h2>${p.id ? `Sửa sản phẩm #${esc(p.id)}` : 'Thêm sản phẩm mới'}</h2>
            <button type="button" class="pf-close js-modal-close">&times;</button></div>
        <div class="pf-grid">
            <label class="pf-field pf-full"><span>Tên sản phẩm</span><input name="name" value="${esc(p.name)}" required></label>
            ${categorySelect(p.category)}
            ${field('Danh mục con', 'categoryChild', p.categoryChild)}
            <label class="pf-field"><span>Hãng SX</span><input name="brand" list="pf-brands" value="${esc(p.brand)}" required>
                <datalist id="pf-brands">${brands.map(b => `<option value="${esc(b)}">`).join('')}</datalist></label>
            ${field('Giá bán (đ)', 'price', p.price, 'type="number" min="0" required')}
            ${field('Bảo hành (tháng)', 'guarantee', p.guarantee, 'type="number" min="0"')}
            ${field('Giảm giá (%)', 'sale', Math.round((p.sale || 0) * 100), 'type="number" min="0" max="100"')}
            ${field('Tồn kho', 'stock', p.stock ?? 0, 'type="number" min="0"')}
            <label class="pf-field pf-check"><input type="checkbox" name="discontinued" ${p.discontinued ? 'checked' : ''}> <span>Ngừng kinh doanh</span></label>
            ${imageField(p)}
            ${area('Mô tả', 'describe', (p.describe || []).join('\n'), '(mỗi dòng 1 ý)', 4)}
            ${area('Thuộc tính', 'attributes', fromMap(p.attributes), '(Tên: giá trị – mỗi dòng 1 thuộc tính)', 4)}
            ${area('Thông số kỹ thuật', 'specifications', fromMap(p.specifications), '(Tên: giá trị; nhiều giá trị ngăn cách bằng " | ", có thể để trống)', 6)}
        </div>
        <p class="pf-error"></p>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Hủy</button>
            <button type="submit" class="pf-btn pf-btn--primary pf-submit">Xác nhận</button>
        </div>
    </form>`
}

function viewHtml(p) {
    const table = obj => Object.keys(obj || {}).length
        ? `<table class="pv-table">${Object.entries(obj).map(([k, v]) =>
            `<tr><th>${esc(k)}</th><td>${Array.isArray(v) ? v.map(esc).join('<br>') : esc(v)}</td></tr>`).join('')}</table>`
        : '<p class="pv-empty">Chưa có thông tin</p>'

    return `
    <div class="product-view">
        <div class="pf-head"><h2>${esc(p.name)}</h2><button type="button" class="pf-close js-modal-close">&times;</button></div>
        <div class="pv-images">${(p.imageList || []).map(src => `<img src="${esc(src)}" alt="">`).join('')}</div>
        <table class="pv-table">
            <tr><th>ID</th><td>${esc(p.id)}</td></tr>
            <tr><th>Danh mục</th><td>${esc(p.category)}${p.categoryChild ? ' / ' + esc(p.categoryChild) : ''}</td></tr>
            <tr><th>Hãng SX</th><td>${esc(p.brand)}</td></tr>
            <tr><th>Giá bán</th><td>${formatPrice(p.price)}</td></tr>
            <tr><th>Giảm giá</th><td>${Math.round((p.sale || 0) * 100)}%</td></tr>
            <tr><th>Bảo hành</th><td>${esc(p.guarantee)} tháng</td></tr>
            <tr><th>Tồn kho</th><td>${esc(p.stock ?? '—')} (${STATUS_LABEL[getStatus(p)]})</td></tr>
        </table>
        <h4>Mô tả</h4><ul>${(p.describe || []).map(d => `<li>${esc(d)}</li>`).join('')}</ul>
        <h4>Thuộc tính</h4>${table(p.attributes)}
        <h4>Thông số kỹ thuật</h4>${table(p.specifications)}
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Đóng</button>
            <button type="button" class="pf-btn pf-btn--primary js-edit-from-view" data-id="${esc(p.id)}">Sửa</button>
        </div>
    </div>`
}

/* ---------- ảnh: chọn file -> lưu vào Product Image/ComputerComponent/<tên sản phẩm>/ ---------- */
function imageField(p) {
    return `<div class="pf-field pf-full">
        <span>Ảnh <small>(chọn file, sẽ lưu vào Product Image/ComputerComponent/&lt;tên sản phẩm&gt;/ ; lần đầu trình duyệt sẽ hỏi chọn thư mục ComputerComponent)</small></span>
        <div class="pf-existing">${(p.imageList || []).map(src => `
            <div class="pf-img"><img src="${esc(src)}" alt="">
                <input type="hidden" name="keepImage" value="${esc(src)}">
                <button type="button" class="js-remove-img" title="Bỏ ảnh này">&times;</button></div>`).join('')}</div>
        <div class="pf-pick">
            <input type="file" class="js-image-input" accept="image/*" multiple>
            <small class="pf-count"></small>
        </div>
        <small>Có thể chọn nhiều ảnh, chọn thêm nhiều lần để cộng dồn vào danh sách. Ảnh đầu tiên là ảnh đại diện.</small>
        <div class="pf-preview"></div>
    </div>`
}

/* ---------- lưu ảnh vào Product Image/ComputerComponent/<tên sản phẩm>/ ----------
 * Dùng File System Access API: chỉ Chrome/Edge, trang phải chạy qua localhost */
const IMAGE_ROOT = '../Product Image/ComputerComponent'  // đường dẫn lưu vào db (tính từ thư mục HTML)
const BAD_CHARS = /[\\/:*?"<>|#%]/g                       // ký tự Windows không cho phép + # %
let imageRootDir = null                                   // handle thư mục ComputerComponent, chọn 1 lần / phiên

const safeFolderName = name =>
    name.replace(BAD_CHARS, '').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 80)

// Mở hộp thoại chọn thư mục ComputerComponent (phải gọi ngay trong sự kiện submit)
async function getImageRootDir() {
    if (!window.showDirectoryPicker)
        throw new Error('Trình duyệt không hỗ trợ ghi file, hãy dùng Chrome/Edge và mở trang bằng localhost')
    if (imageRootDir && (await imageRootDir.queryPermission({ mode: 'readwrite' })) === 'granted') return imageRootDir
    const dir = await window.showDirectoryPicker({ id: 'computer-component', mode: 'readwrite' })
    if (dir.name !== 'ComputerComponent') throw new Error('Hãy chọn đúng thư mục "ComputerComponent" (trong Product Image)')
    return imageRootDir = dir
}

// Tên file chưa tồn tại trong thư mục: a.jpg -> a-1.jpg -> a-2.jpg ...
async function uniqueName(dir, name) {
    const dot = name.lastIndexOf('.')
    const base = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : ''
    for (let i = 0; ; i++) {
        const candidate = i ? `${base}-${i}${ext}` : name
        try { await dir.getFileHandle(candidate) } catch { return candidate }
    }
}

// Ghi file ảnh vào thư mục sản phẩm, trả về mảng đường dẫn để lưu vào imageList.
// keptImages: ảnh cũ còn giữ lại; nếu có thì dùng lại thư mục của chúng, không thì tạo thư mục theo tên sản phẩm.
async function saveImages(root, files, productName, keptImages = []) {
    const first = keptImages[0] || ''
    const keptFolder = first.startsWith(IMAGE_ROOT + '/') ? first.slice(IMAGE_ROOT.length + 1).split('/')[0] : ''
    const folder = keptFolder || safeFolderName(productName)
    if (!folder) throw new Error('Tên sản phẩm không hợp lệ để đặt tên thư mục')

    const dir = await root.getDirectoryHandle(folder, { create: true })
    const paths = []
    for (const file of files) {
        const name = await uniqueName(dir, file.name.replace(BAD_CHARS, ''))
        const writable = await (await dir.getFileHandle(name, { create: true })).createWritable()
        await writable.write(file)
        await writable.close()
        paths.push(`${IMAGE_ROOT}/${folder}/${name}`)
    }
    return paths
}

/* ---------- lưu sản phẩm (chỉ gọi hàm trong fetch.js) ---------- */
async function save(form) {
    const fd = new FormData(form)
    const id = form.dataset.id
    const products = getState().products || []
    const name = fd.get('name').trim()

    const kept = fd.getAll('keepImage')
    const files = pendingFiles.filter(f => f.type.startsWith('image/'))
    // phải gọi sớm nhất (trước các await khác) để còn "user activation" mở hộp thoại chọn thư mục
    const root = files.length ? await getImageRootDir() : null

    // ảnh mới được ghi vào Product Image/ComputerComponent/<tên sản phẩm>/ rồi trả về các đường dẫn
    const imageList = files.length ? [...kept, ...await saveImages(root, files, name, kept)] : kept

    const fields = {
        name,
        imageList,
        price: Number(fd.get('price')) || 0,
        guarantee: String(fd.get('guarantee') || '0'),
        brand: fd.get('brand').trim(),
        category: fd.get('category'),
        categoryChild: fd.get('categoryChild').trim(),
        attributes: toMap(fd.get('attributes')),
        sale: Math.min(100, Math.max(0, Number(fd.get('sale')) || 0)) / 100,
        stock: Number(fd.get('stock')) || 0,
        discontinued: fd.has('discontinued'),
        describe: lines(fd.get('describe')),
        specifications: toMap(fd.get('specifications'))
    }

    if (id) {
        // PUT thay thế toàn bộ => giữ lại các field cũ không có trong form
        const saved = await updateData(BASE_URL, COMPUTER_API, id, { ...findProduct(id), ...fields })
        dispatch('upsertProduct', saved)
        closeModal()
    } else {
        const newId = String(Math.max(0, ...products.map(p => Number(p.id) || 0)) + 1)
        const saved = await addData(BASE_URL, COMPUTER_API, { id: newId, ...fields })
        dispatch('upsertProduct', saved)
        closeModal()
        // sản phẩm mới nằm cuối danh sách -> bỏ lọc và nhảy tới trang cuối
        navigate({ page: Math.ceil(getState().products.length / PAGE_SIZE) }, { reset: true })
    }
}

async function toggleDiscontinued(p) {
    const next = !p.discontinued
    if (!confirm(next ? `Ngừng kinh doanh "${p.name}"?` : `Kinh doanh lại "${p.name}"?`)) return
    let saved
    try {
        saved = await patchData(BASE_URL, COMPUTER_API, p.id, { discontinued: next })
    } catch (err) {
        return alert('Không cập nhật được: ' + err.message)
    }
    dispatch('upsertProduct', { ...p, ...saved })
}

/* ---------- sự kiện (dùng delegation vì bảng bị render lại liên tục) ---------- */
function initProductModal() {
    document.querySelector('.add-new').addEventListener('click', () => openModal(formHtml()))

    document.querySelector('.list-info').addEventListener('click', e => {
        const btn = e.target.closest('.js-edit, .js-see-info, .js-remove')
        if (!btn) return
        e.preventDefault()
        const p = findProduct(btn.dataset.id)
        if (!p) return
        if (btn.matches('.js-edit')) openModal(formHtml(p))
        else if (btn.matches('.js-see-info')) openModal(viewHtml(p))
        else toggleDiscontinued(p)
    })

    box.addEventListener('click', e => {
        if (e.target.closest('.js-modal-close')) return closeModal()
        const rm = e.target.closest('.js-remove-img')
        if (rm) return rm.closest('.pf-img').remove()
        const rmNew = e.target.closest('.js-remove-new')
        if (rmNew) { pendingFiles.splice(Number(rmNew.dataset.i), 1); return renderPreview() }
        const edit = e.target.closest('.js-edit-from-view')
        if (edit) openModal(formHtml(findProduct(edit.dataset.id)))
    })

    box.addEventListener('change', e => {
        if (!e.target.matches('.js-image-input')) return
        const same = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
        for (const f of e.target.files) {
            if (f.type.startsWith('image/') && !pendingFiles.some(x => same(x, f))) pendingFiles.push(f)
        }
        e.target.value = ''   // cho phép chọn tiếp (kể cả chọn lại đúng file vừa bỏ)
        renderPreview()
    })

    box.addEventListener('submit', async e => {
        const form = e.target.closest('.product-form')
        if (!form) return
        e.preventDefault()
        const btn = form.querySelector('.pf-submit'), err = form.querySelector('.pf-error')
        btn.disabled = true
        err.textContent = ''
        try { await save(form) }
        catch (ex) { err.textContent = 'Không lưu được: ' + ex.message; btn.disabled = false }
    })

    viewport.addEventListener('mousedown', e => { if (e.target === viewport) closeModal() })
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal() })
}

/* =====================================================================
 * 3. KHỞI CHẠY
 * ===================================================================== */
const listApi = ['computerComponents']

initFilters()        // đọc URL, khôi phục select + ô tìm kiếm, gắn sự kiện
initProductModal()   // gắn sự kiện thêm / sửa / xem

function renderProduct(list) {
    const products = Object.values(list).find(v => Array.isArray(v)) || [];

    dispatch('addProducts', products.flat())
    attach(invoiceManagement, '.products-list')
    attach(pagination, '.pagination-list')
    attach(lowStockCount, '.js-inventory-alert')
    attach(outOfStockCount, '.js-out-of-stock')
    attach(eolCount, '.js-cease-business-operations')
    attach(inventoryValue, '.js-inventory-value')
}

getData(BASE_URL, ...listApi).then(data => renderProduct(data));