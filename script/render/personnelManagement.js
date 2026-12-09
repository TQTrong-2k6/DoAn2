import BASE_URL from '../config.js'
import getData, { addData, updateData, patchData } from "../fetch.js";
import { attach, connect } from "../store.js";
import personnelManagement, {
    pagination, totalCount, activeCount, inactiveCount, roleCount, adminCount, supportCount, warehouseCount,
    PAGE_SIZE, STATUS, esc, getStatus, avatarHtml, parseQuery, nextId
} from "../component/personnelManagement.js"

const PERSONNEL_API = 'personnelManagement'
const getState = connect()(state => state)
const findEmployee = id => (getState().products || []).find(e => String(e.id) === String(id))

/* =====================================================================
 * 1. LỌC / TÌM KIẾM / PHÂN TRANG: đổi URL -> dispatch('setQuery')
 * ===================================================================== */
// Hai ô select trong .filter: [0] = vai trò, [1] = trạng thái
const filterSelects = () => [...document.querySelectorAll('.filter-list select')]
const FILTER_KEYS = ['role', 'status']

// Hai link trong ô "Tổng nhân sự": bấm để lọc theo trạng thái
const STATUS_LINKS = { '.current-company__personnel': STATUS.active, '.inactive-units': STATUS.inactive }

function syncControls() {
    const f = parseQuery()
    filterSelects().forEach((sel, i) => { sel.value = f[FILTER_KEYS[i]] ?? '' })
    document.querySelector('.textSeach').value = f.q
    for (const [sel, status] of Object.entries(STATUS_LINKS))
        document.querySelector(sel)?.classList.toggle('is-active', f.status === status)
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

    // Click "Đang hoạt động" / "Tạm khóa" -> lọc theo trạng thái (click lần nữa để bỏ lọc)
    for (const [sel, status] of Object.entries(STATUS_LINKS)) {
        const link = document.querySelector(sel)
        if (!link) continue
        link.classList.add('is-clickable')
        link.addEventListener('click', () => {
            navigate({ status: parseQuery().status === status ? '' : status, page: null })
            document.querySelector('.list-info').scrollIntoView({ behavior: 'smooth' })
        })
    }

    window.addEventListener('popstate', syncControls)
    syncControls() // khôi phục select + ô tìm kiếm theo URL khi reload
}

/* =====================================================================
 * 2. AVATAR: chọn file -> tự ghi vào thư mục avatar -> lấy link lưu vào db
 *    (File System Access API: chỉ Chrome/Edge, trang chạy qua localhost)
 * ===================================================================== */
const AVATAR_URL = '../Avatar'   // đường dẫn lưu vào db (tính từ thư mục HTML) -> ĐỔI cho đúng thư mục avatar của bạn
const MAX_AVATAR_SIZE = 5 * 1024 * 1024
let avatarDir = null             // handle thư mục avatar, chọn 1 lần / phiên
let pendingAvatar = null         // file ảnh mới chọn, chưa ghi xuống ổ đĩa
let avatarPreviewUrl = ''

// Mở hộp thoại chọn thư mục avatar (phải gọi ngay trong sự kiện submit)
async function getAvatarDir() {
    if (!window.showDirectoryPicker)
        throw new Error('Trình duyệt không hỗ trợ ghi file, hãy dùng Chrome/Edge và mở trang bằng localhost')
    if (avatarDir && (await avatarDir.queryPermission({ mode: 'readwrite' })) === 'granted') return avatarDir
    const dir = await window.showDirectoryPicker({ id: 'avatar-dir', mode: 'readwrite' })
    const want = AVATAR_URL.split('/').pop()
    if (dir.name !== want) throw new Error(`Hãy chọn đúng thư mục "${want}"`)
    return avatarDir = dir
}

// Ghi file thành <mã nhân viên>.<đuôi ảnh> (sửa ảnh thì ghi đè), trả về link lưu vào db
async function saveAvatar(dir, file, id) {
    const ext = (file.name.match(/\.[a-z0-9]+$/i)?.[0] || '.jpg').toLowerCase()
    const name = `${String(id).replace(/[^\w-]/g, '')}${ext}`
    const writable = await (await dir.getFileHandle(name, { create: true })).createWritable()
    await writable.write(file)
    await writable.close()
    return `${AVATAR_URL}/${name}?v=${Date.now()}`   // ?v= để trình duyệt không dùng ảnh cũ trong cache
}

function renderAvatarPreview() {
    const hidden = box.querySelector('[name="avatar"]')
    if (!hidden) return
    if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl)
    avatarPreviewUrl = pendingAvatar ? URL.createObjectURL(pendingAvatar) : ''
    const src = avatarPreviewUrl || hidden.value
    box.querySelector('.pf-avatar-preview').innerHTML = src
        ? `<div class="pf-img">${avatarHtml(src, 'pf-avatar-img')}<button type="button" class="js-remove-avatar" title="Bỏ ảnh">&times;</button></div>`
        : avatarHtml('')
}

/* =====================================================================
 * 3. THÊM / SỬA / XEM / NGỪNG HOẠT ĐỘNG (modal trong .fancybox__viewport)
 * ===================================================================== */
const viewport = document.querySelector('.fancybox__viewport')
const box = viewport.querySelector('.view-edit')

const openModal = content => {
    pendingAvatar = null
    box.innerHTML = content
    renderAvatarPreview()
    viewport.classList.remove('hidden')
    document.body.style.overflow = 'hidden'
}
const closeModal = () => {
    pendingAvatar = null
    viewport.classList.add('hidden')
    box.innerHTML = ''
    document.body.style.overflow = ''
}

const field = (label, name, value = '', attrs = '', cls = '') =>
    `<label class="pf-field ${cls}"><span>${label}</span><input name="${name}" value="${esc(value)}" ${attrs}></label>`

// Danh sách vai trò lấy từ ô lọc "Tất cả vai trò"
function roleSelect(current = '') {
    const roles = [...(filterSelects()[0]?.options || [])].map(o => o.value).filter(Boolean)
    if (current && !roles.includes(current)) roles.push(current)
    return `<label class="pf-field"><span>Quyền hạn *</span>
        <select name="role" required><option value="">-- Chọn vai trò --</option>
        ${roles.map(r => `<option value="${esc(r)}"${r === current ? ' selected' : ''}>${esc(r)}</option>`).join('')}
        </select></label>`
}

function formHtml(e = {}) {
    const st = getStatus(e)
    return `
    <form class="product-form" data-id="${esc(e.id ?? '')}">
        <div class="pf-head"><h2>${e.id ? `Sửa nhân viên ${esc(e.id)}` : 'Thêm nhân viên'}</h2>
            <button type="button" class="pf-close js-modal-close">&times;</button></div>
        <div class="pf-grid">
            <div class="pf-field pf-full pf-avatar">
                <span>Ảnh đại diện <small>(chọn file, tự lưu vào thư mục ${esc(AVATAR_URL.split('/').pop())}; lần đầu trình duyệt sẽ hỏi chọn thư mục)</small></span>
                <input type="hidden" name="avatar" value="${esc(e.avatar ?? '')}">
                <div class="pf-pick">
                    <div class="pf-avatar-preview"></div>
                    <input type="file" class="js-avatar-input" accept="image/*">
                </div>
            </div>
            ${field('Họ và tên *', 'name', e.name, 'required', 'pf-full')}
            ${field('Ngày sinh', 'dateOfBirth', e.dateOfBirth, 'type="date"')}
            ${field('Số CCCD', 'citizenIdentityCard', e.citizenIdentityCard, 'inputmode="numeric" pattern="[0-9]{9,12}" title="9 hoặc 12 chữ số"')}
            ${field('Số điện thoại *', 'phoneNo', e.phoneNo, 'type="tel" required pattern="[0-9 +.]{8,15}" title="8-15 ký tự: số, khoảng trắng, + hoặc ."')}
            ${roleSelect(e.role)}
            ${field('Địa chỉ', 'address', e.address, '', 'pf-full')}
            ${field('Tên đăng nhập *', 'users', e.users, 'required autocomplete="off"')}
            ${field('Mật khẩu *', 'password', e.password, 'type="password" required autocomplete="new-password"')}
            <label class="pf-field"><span>Trạng thái</span>
                <select name="status">
                    ${Object.values(STATUS).map(v => `<option value="${v}"${v === st ? ' selected' : ''}>${v}</option>`).join('')}
                </select></label>
        </div>
        <p class="pf-error"></p>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Hủy</button>
            <button type="submit" class="pf-btn pf-btn--primary pf-submit">Xác nhận</button>
        </div>
    </form>`
}

const formatDate = d => d ? d.split('-').reverse().join('/') : ''

function viewHtml(e) {
    const row = (k, v) => `<tr><th>${k}</th><td>${esc(v) || '—'}</td></tr>`
    return `
    <div class="product-view">
        <div class="pf-head"><h2>${esc(e.name)}</h2><button type="button" class="pf-close js-modal-close">&times;</button></div>
        <div class="pv-avatar">${avatarHtml(e.avatar, 'pf-avatar-img')}</div>
        <table class="pv-table">
            ${row('Mã nhân viên', e.id)}
            ${row('Ngày sinh', formatDate(e.dateOfBirth))}
            ${row('Số CCCD', e.citizenIdentityCard)}
            ${row('Số điện thoại', e.phoneNo)}
            ${row('Địa chỉ', e.address)}
            ${row('Quyền hạn', e.role)}
            ${row('Tên đăng nhập', e.users)}
            ${row('Mật khẩu', '••••••••')}
            ${row('Trạng thái', getStatus(e))}
        </table>
        <div class="pf-actions">
            <button type="button" class="pf-btn js-modal-close">Đóng</button>
            <button type="button" class="pf-btn pf-btn--primary js-edit-from-view" data-id="${esc(e.id)}">Sửa</button>
        </div>
    </div>`
}

const digits = v => String(v ?? '').replace(/\D/g, '')

async function save(form) {
    const fd = new FormData(form)
    const id = form.dataset.id
    const list = getState().products || []

    // phải gọi sớm nhất (trước các await khác) để còn "user activation" mở hộp thoại chọn thư mục
    const dir = pendingAvatar ? await getAvatarDir() : null

    const fields = {
        name: fd.get('name').trim(),
        dateOfBirth: fd.get('dateOfBirth'),
        citizenIdentityCard: fd.get('citizenIdentityCard').trim(),
        phoneNo: fd.get('phoneNo').trim(),
        address: fd.get('address').trim(),
        role: fd.get('role'),
        users: fd.get('users').trim(),
        password: fd.get('password'),
        status: fd.get('status')
    }

    // không cho trùng số điện thoại / CCCD / tên đăng nhập với nhân viên khác
    const others = list.filter(e => String(e.id) !== id)
    if (others.some(e => digits(e.phoneNo) === digits(fields.phoneNo))) throw new Error('Số điện thoại đã tồn tại')
    if (fields.citizenIdentityCard && others.some(e => digits(e.citizenIdentityCard) === digits(fields.citizenIdentityCard)))
        throw new Error('Số CCCD đã tồn tại')
    if (others.some(e => String(e.users ?? '').toLowerCase() === fields.users.toLowerCase())) throw new Error('Tên đăng nhập đã tồn tại')

    const empId = id || nextId(list)
    fields.avatar = pendingAvatar ? await saveAvatar(dir, pendingAvatar, empId) : fd.get('avatar')

    if (id) {
        // PUT thay thế toàn bộ => giữ lại các field cũ không có trong form
        const saved = await updateData(BASE_URL, PERSONNEL_API, id, { ...findEmployee(id), ...fields })
        dispatch('upsertProduct', saved)
        closeModal()
    } else {
        const saved = await addData(BASE_URL, PERSONNEL_API, { id: empId, ...fields })
        dispatch('upsertProduct', saved)
        closeModal()
        // nhân viên mới nằm cuối danh sách -> bỏ lọc và nhảy tới trang cuối
        navigate({ page: Math.ceil(getState().products.length / PAGE_SIZE) }, { reset: true })
    }
}

// "Xóa" chỉ đổi trạng thái sang Ngừng hoạt động (dữ liệu vẫn giữ); muốn mở lại thì sửa trạng thái trong form
async function stopEmployee(e) {
    if (getStatus(e) === STATUS.inactive) return alert(`"${e.name}" đã ngừng hoạt động rồi.`)
    if (!confirm(`Ngừng hoạt động tài khoản của "${e.name}"?`)) return
    let saved
    try {
        saved = await patchData(BASE_URL, PERSONNEL_API, e.id, { status: STATUS.inactive })
    } catch (err) {
        return alert('Không cập nhật được: ' + err.message)
    }
    dispatch('upsertProduct', { ...e, ...saved })
}

function initPersonnelModal() {
    document.querySelector('.add-new').addEventListener('click', () => openModal(formHtml()))

    // dùng delegation vì bảng bị render lại liên tục
    document.querySelector('.list-info').addEventListener('click', ev => {
        const b = ev.target.closest('.js-edit, .js-see-info, .js-remove')
        if (!b) return
        ev.preventDefault()
        const emp = findEmployee(b.dataset.id)
        if (!emp) return
        if (b.matches('.js-edit')) openModal(formHtml(emp))
        else if (b.matches('.js-see-info')) openModal(viewHtml(emp))
        else stopEmployee(emp)
    })

    box.addEventListener('click', ev => {
        if (ev.target.closest('.js-modal-close')) return closeModal()
        const edit = ev.target.closest('.js-edit-from-view')
        if (edit) return openModal(formHtml(findEmployee(edit.dataset.id)))
        if (ev.target.closest('.js-remove-avatar')) {   // bỏ ảnh mới chọn, hoặc bỏ ảnh hiện tại
            if (pendingAvatar) pendingAvatar = null
            else box.querySelector('[name="avatar"]').value = ''
            renderAvatarPreview()
        }
    })

    box.addEventListener('change', ev => {
        if (!ev.target.matches('.js-avatar-input')) return
        const file = ev.target.files[0]
        ev.target.value = ''
        const err = box.querySelector('.pf-error')
        err.textContent = ''
        if (!file) return
        if (!file.type.startsWith('image/')) { err.textContent = 'Chỉ chọn file ảnh'; return }
        if (file.size > MAX_AVATAR_SIZE) { err.textContent = 'Ảnh tối đa 5MB'; return }
        pendingAvatar = file
        renderAvatarPreview()
    })

    box.addEventListener('submit', async ev => {
        const form = ev.target.closest('.product-form')
        if (!form) return
        ev.preventDefault()
        const b = form.querySelector('.pf-submit'), err = form.querySelector('.pf-error')
        b.disabled = true
        err.textContent = ''
        try { await save(form) }
        catch (ex) { err.textContent = 'Không lưu được: ' + ex.message; b.disabled = false }
    })

    viewport.addEventListener('mousedown', ev => { if (ev.target === viewport) closeModal() })
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeModal() })
}

/* =====================================================================
 * 4. KHỞI CHẠY
 * ===================================================================== */
const listApi = [PERSONNEL_API]

initFilters()
initPersonnelModal()

function renderProduct(list) {
    const listEmpl = Object.values(list).find(v => Array.isArray(v)) || [];

    dispatch('addProducts', listEmpl.flat())
    attach(personnelManagement, '.manager-empl')
    attach(pagination, '.pagination-list')
    attach(totalCount, '.js-inventory-alert')
    attach(activeCount, '.personnel-active')
    attach(inactiveCount, '.personnel-inactive')
    attach(roleCount, '.js-out-of-stock')
    attach(adminCount, '.quantity-admin')
    attach(supportCount, '.quantity-support')
    attach(warehouseCount, '.quantity-warehouse')
}

getData(BASE_URL, ...listApi).then(data => renderProduct(data));