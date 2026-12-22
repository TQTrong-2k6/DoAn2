import html from "../core.js";
import { connect } from "../store.js";

const fmt = n => Math.round(n).toLocaleString('vi-VN') + 'đ';

function orderHistory(data){
    return data.map(v => `
            <tr class="text-center text-[14px]">
                <td>${v.id}</td>
                <td class="text-[13px]">${v.customer.name}</td>
                <td>${v.customer.address + " " + v.customer.district + " " + v.customer.province}</td>
                <td class="font-bold text-[15px] text-red-600">${fmt(v.total)}</td>
                <td class="flex flex-col gap-[5px] items-center">
                    <span class="delivery-status p-[2px_5px] rounded-[5px] bg-cyan-200 max-w-[120px]">
                        <i class="fa-solid fa-truck-moving"></i> ${v.status}
                    </span>
                </td>
                <td><a class="js-see-more p-[5px] font-bold text-[13px] rounded-[5px] bg-cyan-200" data-id="${v.id}">Chi tiết</a></td>
            </tr>
        `).join('');
}

function personnalProfile(data){
    const infoBill = Object.values(data) || []; 
    
    return html`
        <colgroup>
            <col width = 100>
            <col width = 180>
            <col width = 250>
            <col width = 180>
            <col width = 150>
            <col width = 100>
        </colgroup>
        <tbody>
            <tr class="text-center bg-[var(--color-primary)] text-[15px] font-semibold text-white">
                <td style="border-radius: 10px 0 0 0;">Mã đơn hàng</td>
                <td>Tên người nhận</td>
                <td>Địa chỉ</td>
                <td>Tổng tiền</td>
                <td>Trạng thái & Bảo hành</td>
                <td style="border-radius: 0 10px 0 0;">Thao tác</td>
            </tr>
            ${orderHistory(infoBill)}
        </tbody>`
}

export default connect(state => state.products)(personnalProfile)

function renderInvoiceDetails(listItem){
    return listItem.map( v => `
        <tr class="text-center list-content">
            <td><a href="./productDetails.html?table=${v.table}&id=${v.id}" class="img-product link-product flex flex-col items-center" data-id=""><img src="${v.image}" width="50" alt=""><span>ID: ${v.id}</span></a></td>
            <td><a href="./productDetails.html?table=${v.table}&id=${v.id}" class="js-see-info link-product" data-id="">${v.name}</a></td>
            <td class="text-red-600 font-bold">${fmt(v.price)}</td>
            <td>${v.quantity}</td>
            <td class="text-red-600 font-bold">${fmt(v.quantity * v.price)}</td>
            <td class="text-teal-300">
                    <span class="text-[12px]">Bảo hành đến: <span class="font-bold">dd/MM/yyyy</span></span></td>
            </tr>`).join('')
}

export function invoiceDetails(invoice){
    console.log(invoice)
    return html`
        <div class="header-order__information flex justify-between items-center bg-[var(--color-secondary)] p-[15px_20px] text-white rounded-[9px_9px_0_0]">
            <div>
                <span class="font-bold p-[10px_5px]">Mã hóa đơn: ${invoice.id}</span>
                <span>12/12/2026-14:00</span>
                <span>|</span>
                <span>Thanh toán: <span class="font-bold">VNPAY-QR (Đã thanh toán)</span></span>
            </div>
            <span class="delivery bg-[var(--color-primary)] p-[5px_25px] rounded-[30px]">
                <i class="fa-solid fa-truck-fast"></i> ${invoice.status}
            </span>
        </div>
        <div class="order-information pb-[8px]">
            <h2 class="p-[15px_10px] text-[17px] flex justify-between"><span>Tên người nhận: <span class="font-bold">${invoice.customer.name}</span></span>
                ${["Giao hàng thành công", "Đã hủy"].includes(invoice.status) ? ''
                    : `<span class="bg-red-500 p-[6px] text-[15px] rounded-[5px] cursor-pointer js-cancel-order" data-id="${invoice.id}">Hủy đơn hàng</span>`}
            </h2>
            <div class="order-table-wrapper">
                <table dir="ltr" style="margin-left: auto; margin-right: auto;" cellspacing="0" cellpadding="0">
                    <colgroup>
                        <col width = 100>
                        <col width = 400>
                        <col width = 200>
                        <col width = 100>
                        <col width = 200>
                        <col width = 100>
                    </colgroup>
                    <tbody>
                        <tr class="text-center header-list">
                            <td class="rounded-[10px_0_0] border-t-[0]">Ảnh</td>
                            <td>Tên sản phẩm</td>
                            <td>Đơn giá</td>
                            <td>Số lượng</td>
                            <td>Tổng tiền</td>
                            <td class="rounded-[0_10px_0_0] border-t-[0]">Bảo hành</td>
                        </tr>
                        ${renderInvoiceDetails(invoice.items)}
                    </tbody>
                </table>
            </div>
        </div>
    `
};

