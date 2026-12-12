import html from "../core.js";
import storage from "../util/storage.js";

const fmt = n => Math.round(n).toLocaleString('vi-VN');

const items = storage.get('cart') || []
    
const total = items.reduce((a, v) => a += v.price * v.quantity, 0);

function cart(){
    return items.map(value => `
        <tr class="cart-item" data-id="${value.id}" data-table="${value.table}">
            <td>
                <div class="flex items-start max-[1199px]:block max-[1199px]:text-center">
                    <img src="${value.image}" alt="" class="3xl:w-[120px] bk-product-image" width="75">
                    <a class="remove-product mt-[10px] hidden max-[1199px]:block"><i class="fa-regular fa-trash-can"></i></a>
                    <div class="max-[1199px]:hidden" style="float: left;margin-left: 16px;">
                        <a href="">
                            <b class="name bk-product-name">
                                ${value.name}
                            </b>
                        </a>
                        <p>
                            <b>Bảo hành: </b>
                            <span style="color: red;margin-left: 4px;">${value.guarantee} Tháng</span>
                        </p>
                    </div>
                </div>
            </td>
            <td class="min-[1200px]:w-[180px] min-[1200px]:text-center">
                <div class="hidden max-[1199px]:flex flex-col ">
                    <div class="block text-[13px]" style="float: left;">
                        <a href="">
                            <b class="name bk-product-name">
                                ${value.name}
                            </b>
                        </a>
                        <p>
                            <b>Bảo hành: </b>
                            <span style="color: red;margin-left: 4px;">${value.guarantee} Tháng</span>
                        </p>
                    </div>
                    <div><b class="bk-product-price text-[13px]">${fmt(value.price)} đ</b></div>
                </div>
                <span class="max-[1199px]:hidden">${fmt(value.price)} VNĐ</span>
            </td>
            <td class="max-[1199px]:w-[120px]" width="140">
                <p class="min-[1200px]:hidden" style="margin: 0 0 10px;text-align: center;"><b style="font-size: 14px;color: red;"><span class="js-total-item-price">${fmt(value.price * value.quantity)}</span> đ</b></p>
                <div class="unit-detail-amount-control" data-table="${value.table}" data-id="${value.id}">
                    <a class="js-qty-minus"><i class="fa-solid fa-minus"></i></a>
                    <input type="number" value="${value.quantity}" min="1" max="999" class="js-quantity-buy">
                    <a class="js-qty-plus"><i class="fa-solid fa-plus"></i></a>
                </div>
            </td>
            <td class="max-[1199px]:hidden" style="width: 180px; text-align: center;">
                <b><span class="js-total-item-price">${fmt(value.price * value.quantity)}</span> VND</b>
            </td>
            <td class="max-[1199px]:hidden" width="45">
                <a class="remove-product" title="Xóa sản phẩm">
                    <i class="fa-regular fa-trash-can"></i>
                </a>
            </td>
        </tr>`).join('');
}

export default function shoppingCart(){
    return items.length ? html`
        <div class="flex justify-between pb-[10px]">
            <h1 class="font-bold text-[#007782]">Giỏ hàng</h1>
            <button type="button" class="js-clear-all-cart">
                <b class="text-[var(--color-primary)]">Xóa toàn bộ giỏ hàng</b>
            </button>
        </div>
        <form action="" method="post" id="shoppingCart-form">
            <table bordercolor="#CCCCCC" style="border-collapse:collapse; width:100%; margin-top:10px;" class="cart-items-group">
                <tbody>
                    ${cart()}
                    <tr>
                        <td colspan="5">
                            <div class="total">
                                <b>Tổng tiền:</b>                
                                <b style="color:#e20505; font-size:18px;"><span class="js-total-cart-price js-total-item-price">${fmt(total)}</span> VNĐ</b>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
            <div class="customer_info-group">
                <div class="col-item">
                    <p class="col-titlte">THÔNG TIN NGƯỜI MUA</p>
                    <p class="mb-[10px]">Để tiếp tục đặt hàng, quý khách xin vui lòng nhập thông tin bên dưới</p>
                    <table width="100%">
                        <tbody id="register-form">
                            <tr class="form-group">
                                <td width="125">
                                    Họ tên <span class="text-red-600">*</span>
                                </td>
                                <td>
                                    <input type="text" name="user_info[name]" rules="required" id="buyer_name" class="input-text" value="">
                                    <span class="form-message"></span>
                                </td>
                            </tr>
                            <tr class="form-group">
                                <td width="125">
                                    SDT <span class="text-red-600">*</span>
                                </td>
                                <td>
                                    <input type="text" name="user_info[mobile]" rules="required" id="buyer_tel" class="input-text" value="">
                                    <span class="form-message"></span>
                                </td>
                            </tr>
                            <tr class="form-group">
                                <td width="125">
                                    Email <span class="text-red-600">*</span>
                                </td>
                                <td>
                                    <input type="text" name="user_info[email]" rules="required|email" id="buyer_email" class="input-text" value="">
                                    <span class="form-message"></span>
                                </td>
                            </tr>
                            <tr class="form-group">
                                <td width="125">
                                    Địa chỉ <span class="text-red-600">*</span>
                                </td>
                                <td>
                                    <textarea name="user_info[address]" rules="required" id="buyer_address" data-gtm-form-interact-field-id="0"></textarea>
                                    <span class="form-message"></span>
                                </td>
                            </tr>
                            <tr>
                                <td width="125">
                                    Tỉnh/Thành phố <span class="text-red-600">*</span>
                                </td>
                                <td>
                                    <select name="user_info[province]" id="ship_to_province" onchange="getDistrict(this.value)">
                                        <option value="0">Chọn Tỉnh/Thành phố</option>
                                        <option value="An Giang">An Giang</option>
                                        <option value="Bà Rịa - Vũng Tàu">Bà Rịa - Vũng Tàu</option>
                                        <option value="Bắc Giang">Bắc Giang</option>
                                        <option value="Bắc Kạn">Bắc Kạn</option>
                                        <option value="Bạc Liêu">Bạc Liêu</option>
                                        <option value="Bắc Ninh">Bắc Ninh</option>
                                        <option value="Bến Tre">Bến Tre</option>
                                        <option value="Bình Định">Bình Định</option>
                                        <option value="Bình Dương">Bình Dương</option>
                                        <option value="Bình Phước">Bình Phước</option>
                                        <option value="Bình Thuận">Bình Thuận</option>
                                        <option value="Cà Mau">Cà Mau</option>
                                        <option value="Cần Thơ">Cần Thơ</option>
                                        <option value="Cao Bằng">Cao Bằng</option>
                                        <option value="Đà Nẵng">Đà Nẵng</option>
                                        <option value="Đắk Lắk">Đắk Lắk</option>
                                        <option value="Đắk Nông">Đắk Nông</option>
                                        <option value="Điện Biên">Điện Biên</option>
                                        <option value="Đồng Nai">Đồng Nai</option>
                                        <option value="Đồng Tháp">Đồng Tháp</option>
                                        <option value="Gia Lai">Gia Lai</option>
                                        <option value="Hà Giang">Hà Giang</option>
                                        <option value="Hà Nam">Hà Nam</option>
                                        <option value="Hà Nội">Hà Nội</option>
                                        <option value="Hà Tĩnh">Hà Tĩnh</option>
                                        <option value="Hải Dương">Hải Dương</option>
                                        <option value="Hải Phòng">Hải Phòng</option>
                                        <option value="Hậu Giang">Hậu Giang</option>
                                        <option value="Hòa Bình">Hòa Bình</option>
                                        <option value="Hưng Yên">Hưng Yên</option>
                                        <option value="Khánh Hòa">Khánh Hòa</option>
                                        <option value="Kiên Giang">Kiên Giang</option>
                                        <option value="Kon Tum">Kon Tum</option>
                                        <option value="Lai Châu">Lai Châu</option>
                                        <option value="Lâm Đồng">Lâm Đồng</option>
                                        <option value="Lạng Sơn">Lạng Sơn</option>
                                        <option value="Lào Cai">Lào Cai</option>
                                        <option value="Long An">Long An</option>
                                        <option value="Nam Định">Nam Định</option>
                                        <option value="Nghệ An">Nghệ An</option>
                                        <option value="Ninh Bình">Ninh Bình</option>
                                        <option value="Ninh Thuận">Ninh Thuận</option>
                                        <option value="Phú Thọ">Phú Thọ</option>
                                        <option value="Phú Yên">Phú Yên</option>
                                        <option value="Quảng Bình">Quảng Bình</option>
                                        <option value="Quảng Nam">Quảng Nam</option>
                                        <option value="Quảng Ngãi">Quảng Ngãi</option>
                                        <option value="Quảng Ninh">Quảng Ninh</option>
                                        <option value="Quảng Trị">Quảng Trị</option>
                                        <option value="Sóc Trăng">Sóc Trăng</option>
                                        <option value="Sơn La">Sơn La</option>
                                        <option value="Tây Ninh">Tây Ninh</option>
                                        <option value="Thái Bình">Thái Bình</option>
                                        <option value="Thái Nguyên">Thái Nguyên</option>
                                        <option value="Thanh Hóa">Thanh Hóa</option>
                                        <option value="Thừa Thiên Huế">Thừa Thiên Huế</option>
                                        <option value="Tiền Giang">Tiền Giang</option>
                                        <option value="TP Hồ Chí Minh">TP Hồ Chí Minh</option>
                                        <option value="Trà Vinh">Trà Vinh</option>
                                        <option value="Tuyên Quang">Tuyên Quang</option>
                                        <option value="Vĩnh Long">Vĩnh Long</option>
                                        <option value="Vĩnh Phúc">Vĩnh Phúc</option>
                                        <option value="Yên Bái">Yên Bái</option>
                                    </select>
                                </td>
                            </tr>
                            <tr>
                                <td width="125">
                                    Quận/Huyện <span class="text-red-600">*</span>
                                </td>
                                <td>
                                    <select name="user_info[district]" id="js-district-holder" class="form-control">
                                        <option value="0">Chọn Quận/Huyện</option>
                                    </select>
                                </td>
                            </tr>
                            <tr>
                                <td width="125">
                                    Ghi chú <span class="text-red-600">*</span>
                                </td>
                                <td>
                                    <textarea name="user_info[note]" id="buyer_note" data-gtm-form-interact-field-id="0" style="height: 100px;"></textarea>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="col-item">
                    <p class="col-titlte">TỔNG TIỀN</p>
                    <div class="cart-voucher-group">
                        <div class="cart-voucher-form">
                            <input type="text" class="voucher-input js_voucher_input !outline-[#142ab0]" id="js_voucher_input" placeholder="Mã Voucher">
                            <a class="red btn-check-voucher" onclick="open_voucher()"><i class="fa-solid fa-ticket" style="transform: rotate(45deg);margin-right: 5px"></i>Chọn mã voucher</a>
                        </div>
                        <div class="font-500 text-14" id="js-cart-voucher-message" style="margin-top: 12px; line-height: 20px; display: none;"></div>
                    </div>
                    <div class="total text-right">
                        <div class="mb-[4px] flex items-center justify-between">
                            <span>Tổng cộng</span>
                            <span><span class="js-total-cart-price-temp js-total-item-price">${fmt(total)}</span> VND</span>
                        </div>
                        <div class="flex items-center justify-between">
                            <span>Giảm giá Voucher</span>
                            <span><span class="js-voucher-discount">0</span> VND</span>
                        </div>
                        <div class="flex justify-between text-[16px] mt-[8px]">
                            <b>Thành tiền</b>
                            <span>
                                <b class="text-[#e20505]"><span class="js-total-cart-price js-total-item-price">${fmt(total)}</span> VND</b>
                                <span class="block text-[14px]">(Giá đã bao gồm VAT)</span>
                            </span>
                        </div>
                    </div>
                    <div class="cart-btn-group">
                        <label style="display: block;margin-bottom: 12px;">
                            <input type="checkbox" style="transform: translateY(2px);">
                            <b>Tôi đã đọc và đồng ý với các Điều kiện giao dịch chung của website</b>
                        </label>
                        <div class="w-full text-red-600 font-bold mb-[16px]" id="js-cart-note"></div>
                        <a target="_blank" rel="nofollow" class="txt_b export">
                            <i class="fa fa-print"></i> In báo giá
                        </a>
                        <a class="export">
                            <i class="fa fa-file-excel-o"></i> Tải file excel
                        </a>
                        <button class="js-order" type="submit" style="font-size: 15px;"><i class="fa-solid fa-check"></i> ĐẶT HÀNG</button>
                        <a class="bk-payinsall payinsall js-order">
                            <b style="font-weight: 600;">
                            <i class="fa fa-credit-card border-0" style="margin-right: 4px;"></i> TRẢ GÓP QUA HỒ SƠ
                            </b>
                            <p style="font-size: 12px;margin: 0;">Chỉ từ 9.114.667 đ/tháng</p>
                        </a>
                    </div>
                    <div class="bk-btn">
                        <div class="bk-btn-box">
                            <button class="bk-btn-installment js-order" style="display: inline-block;background-color: #288ad6 !important;color: #ffffff !important" type="button" data-click-event-attached="true">
                                <strong>Trả góp qua thẻ</strong><span>Visa, Master, JCB </span>
                            </button>
                            <button class="bk-btn-installment-amigo js-order" style="display: inline-block;background-color: #f1eb1f !important;color: #235d97 !important" type="button" data-click-event-attached="true">
                                <strong>Mua Ngay - Trả Sau</strong><span class="d-flex align-item-center" style="justify-content: center;"></span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </form>
    ` : `<div class="text-center p-[90px_0]">
            <p class="text-[20px] font-bold mb-[20px]"> Không có sản phẩm nào trong giỏ hàng, vui lòng quay lại </p>
            <a href="./index.html" class="text-[16px] text-red-600 font-semibold"><i class="fa-solid fa-arrow-left"></i> Quay lại trang chủ</a>  
        </div>`;
}