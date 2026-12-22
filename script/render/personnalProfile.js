import BASE_URL from '../config.js'
import { patchData } from "../fetch.js";
import { attach } from "../store.js";
import personnalProfile, { invoiceDetails } from '../component/personnalProfile.js';
import storage from '../util/storage.js';
import '../validator.js';

const $ = document.querySelector.bind(document);
let currentInvoiceId = null //đơn hàng đang được xem chi tiết
const user = storage.get('login')

async function getInvoice(){
    const res = await fetch(`${BASE_URL}bill?idUser=${user.idUser}`);
    const usersInfo = await res.json();

    return usersInfo
} 

async function loadData(){
    
    //Thông tin người dùng
    $('.customer-name').textContent = user.user
    $('.email-customer').textContent = user.email

    $('#fullname').placeholder = user.user
    $('#phoneNo').placeholder = user.phoneNo
    $('#email').placeholder = user.email

    dispatch('addProducts', await getInvoice());
    attach(personnalProfile, '.order-list')
}

loadData()

async function getAllUsers() {
    const res = await fetch(`${BASE_URL}users`);
    if (!res.ok) throw new Error('Không tải được danh sách người dùng');
    return res.json();
}

function showFieldError(selector, message) {
    const group = $(selector).closest('.form-group');
    group.classList.add('invalid');
    group.querySelector('.form-message').innerText = message;
}

const infoForm = new Validator('#register-form');

infoForm.onSubmit = async data => {//sửa thông tin cá nhân
    try {
        // Lấy dữ liệu hiện tại để so sánh
        const res = await fetch(`${BASE_URL}users/${user.idUser}`);
        if (!res.ok) throw new Error('Không tìm thấy người dùng');
        const account = await res.json();

        // Chỉ giữ các trường có nhập VÀ khác giá trị hiện tại
        const payload = {};
        ['fullname', 'phoneNo', 'email', 'gender'].forEach(key => {
            const val = (data[key] ?? '').trim();
            if (val && val !== account[key]) payload[key] = val;
        });

        if (!Object.keys(payload).length) {
            return alert('Bạn chưa thay đổi thông tin nào');
        }

        // Chỉ kiểm tra trùng với các trường thực sự bị đổi, và loại trừ chính mình
        if (payload.email || payload.phoneNo) {
            const others = (await getAllUsers()).filter(u => String(u.id) !== String(account.id));

            if (payload.email && others.some(u => u.email === payload.email))
                return showFieldError('#email', 'Email này đã được sử dụng');
            if (payload.phoneNo && others.some(u => u.phoneNo === payload.phoneNo))
                return showFieldError('#phoneNo', 'Số điện thoại này đã được sử dụng');
        }

        await patchData(BASE_URL, 'users', user.idUser, payload);

        storage.set('login', {
            ...user,
            ...(payload.fullname && { user: payload.fullname }),
            ...(payload.email    && { email: payload.email }),
            ...(payload.phoneNo  && { phoneNo: payload.phoneNo }),
        });

        alert('Cập nhật thông tin thành công');
        window.location.reload();
    } catch (err) {
        console.error(err);
        alert('Có lỗi xảy ra, vui lòng thử lại');
    }
};

const passForm = new Validator('#password-form');

passForm.onSubmit = async data => { // đổi mật khẩu
    try {
        const res = await fetch(`${BASE_URL}users/${user.idUser}`);
        if (!res.ok) throw new Error('Không tìm thấy người dùng');
        const account = await res.json();

        if (account.password !== data.current_password)
            return showFieldError('#current_password', 'Mật khẩu hiện tại không đúng');
        if (data.new_password === data.current_password)
            return showFieldError('#new_password', 'Mật khẩu mới phải khác mật khẩu hiện tại');

        await patchData(BASE_URL, 'users', user.idUser, { password: data.new_password });

        $('#password-form').reset();
        alert('Đổi mật khẩu thành công');
    } catch (err) {
        console.error(err);
        alert('Có lỗi xảy ra, vui lòng thử lại');
    }
};

document.addEventListener('click', e => {// bắt sự kiện click
    if(e.target.closest('.js-logout')){
        if(confirm('Bạn có chắc chắn muốn đăng xuất không?')){
            storage.remove('login');
            window.location.href = './index.html';
        }
        return;
    }

    if(e.target.closest('.js-see-more')){
        handleEvenClickSeeMore(e.target)
        return;
    }
    
    const cancelBtn = e.target.closest('.js-cancel-order')
    if(cancelBtn){
        cancelOrder(cancelBtn.getAttribute('data-id'))
        return;
    }

    if(!e.target.closest('.fancybox__content')){
        $('.fancybox__viewport').classList.remove('active');
    }
})

async function handleEvenClickSeeMore(e){//event click xem chi tiết hóa đơn
    const allInvoice = await getInvoice()
    const id = e.getAttribute('data-id')

    $('.fancybox__content').innerHTML = invoiceDetails(allInvoice.find( v => v.id === id))
    $('.fancybox__viewport').classList.add('active');
}

async function cancelOrder(id){//hủy đơn hàng
    if(!confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?')) return

    try {
        await patchData(BASE_URL, 'bill', id, { status: 'Đã hủy' })
        alert('Hủy đơn hàng thành công')
        dispatch('addProducts', await getInvoice())             // cập nhật lại bảng đơn hàng
        $('.fancybox__viewport').classList.remove('active')     // đóng khung chi tiết
    } catch (err) {
        console.error(err)
        alert('Có lỗi xảy ra, vui lòng thử lại')
    }
}

const navLinks = [...document.querySelectorAll('.display-nav a[href^="#"]')];
const sections = navLinks.map(a => $(a.getAttribute('href')));

function setActiveNav() {
    const OFFSET = 270; // vùng nào chạm đến cách mép trên 270px thì được coi là đang xem
    let current = sections[0].id;

    sections.forEach(sec => {
        if (sec.getBoundingClientRect().top <= OFFSET) current = sec.id;
    });

    // Cuộn xuống tận đáy thì luôn chọn mục cuối
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = sections[sections.length - 1].id;
    }

    navLinks.forEach(a => {
        a.closest('.link-interface')
         .classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
}

window.addEventListener('scroll', setActiveNav, { passive: true });
setActiveNav();