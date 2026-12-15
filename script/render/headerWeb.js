import BASE_URL from '../config.js'
import getData from '../fetch.js'
import storage from "../util/storage.js";
import "../util/cart.js";

const login = storage.get('login');

const CATEGORY_OPTIONS = [
    ['', 'Tất cả danh mục'],
    ['pcGaming', 'PC GAMING'],
    ['pcWorkstation', 'PC WORKSTATION 2D 3D'],
    ['pcGaming:PC AMD Gaming', 'PC AMD GAMING'],
    ['pcMini', 'PC MINI'],
    ['pcOffice', 'PC VĂN PHÒNG'],
    ['pcAI', 'PC AI - TRÍ TUỆ NHÂN TẠO'],
    ['computerComponents', 'Linh kiện máy tính'],
    ['screen', 'Màn hình máy tính'],
    ['gaminggear', 'Gaming Gear'],
    ['laptop', 'LAPTOP'],
];

const categoryOptionsHTML = CATEGORY_OPTIONS
    .map(([value, label]) => `<option value="${value}">${label}</option>`)
    .join('');

(function(){
    document.querySelector('.global-header').innerHTML = `
        <div class="header-top">
            <div class="container">
                <div style="display: flex; justify-content: space-between; padding: 8px 0; align-items: center; position: relative;">
                    <div class="header-top__support">
                        <div class="header-top__support-group">
                            <p class="header-top__support-heading">
                                <i class="fa-solid fa-location-dot"></i>
                                Hệ thống showroom
                            </p>
                            <div class="header-top__support-list">
                                <div class="header-top__support-wrapper">
                                    <p class="header-top__support-title">
                                        <span class="header-top__support-number">01</span>
                                        CHI NHÁNH ĐỐNG ĐA - HÀ NỘI
                                    </p>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-location-dot"></i>
                                        86 Nguyễn Văn Tuyết, Phường Trung Liệt, Quận Đống Đa, Hà Nội
                                    </a>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-map"></i>
                                        Xem bản đồ đường đi
                                    </a>
                                    <a href="index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-phone-volume"></i>
                                        Tel: Vũ à Vũ
                                    </a>
                                    <a href="index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-clock-rotate-left"></i>
                                        Thời gian mở cửa: Từ 09h00-21h00 hàng ngày
                                    </a>
                                </div>
                                <div class="header-top__support-wrapper">
                                    <p class="header-top__support-title">
                                        <span class="header-top__support-number">02</span>
                                        CHI NHÁNH QUẬN 5 - Hồ Chí Minh
                                    </p>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-location-dot"></i>
                                        179 Trần Bình Trọng, Phường 3, Quận 5, TP. HCM
                                    </a>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-map"></i>
                                        Xem bản đồ đường đi
                                    </a>
                                    <a href="index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-phone-volume"></i>
                                        Tel: Vũ à Vũ
                                    </a>
                                    <a href="index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-clock-rotate-left"></i>
                                        Thời gian mở cửa: Từ 07h00-21h00 hàng ngày
                                    </a>
                                    <p class="header-top__support-title" style="margin-top: 20px;">
                                        <span class="header-top__support-number">03</span>
                                        CHI NHÁNH QUẬN PHÚ NHUẬN - Hồ Chí Minh
                                    </p>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-location-dot"></i>
                                        160 Phan Xích Long, Phường 2, Quận Phú Nhuận, TP.HCM
                                    </a>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-map"></i>
                                        Xem bản đồ đường đi
                                    </a>
                                    <a href="index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-phone-volume"></i>
                                        Tel: Vũ à Vũ
                                    </a>
                                    <a href="index.html" class="transition-header-a__hover">
                                        <i class="fa-solid fa-clock-rotate-left"></i>
                                        Thời gian mở cửa: Từ 07h00-21h00 hàng ngày
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div class="header-top__support-group">
                            <p class="header-top__support-heading">
                                <i class="fa-solid fa-phone"></i>
                                Bán hàng trực tuyến
                            </p>
                            <div class="header-top__support-list">
                                <div class="header-top__support-wrapper">
                                    <p class="header-top__support-title">
                                        <span class="header-top__support-number">01</span>
                                        BÁN HÀNG ONLINE
                                    </p>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <span style="color: #31c6fe; display: flex; gap: 4px;"><i class="fa-regular fa-comment-dots"></i>Zalo</span>
                                        0352518829 - Mr.Minh Vũ
                                    </a>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <span style="color: #31c6fe; display: flex; gap: 4px;"><i class="fa-regular fa-comment-dots"></i>Zalo</span>
                                        0332298573 - Mr.Nguyên Chức
                                    </a>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <span style="color: #31c6fe; display: flex; gap: 4px;"><i class="fa-regular fa-comment-dots"></i>Zalo</span>
                                        0869682951 - Mr.Tiến Hiếu
                                    </a>
                                </div>
                                <div class="header-top__support-wrapper">
                                    <p class="header-top__support-title">
                                        <span class="header-top__support-number">02</span>
                                        HỖ TRỢ BẢO HÀNH
                                    </p>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <span style="color: #31c6fe; display: flex; gap: 4px;"><i class="fa-regular fa-comment-dots"></i>Zalo</span>
                                        0352518829 - Mr.Minh Vũ
                                    </a>
                                    <p class="header-top__support-title" style="margin-top: 20px;">
                                        <span class="header-top__support-number">03</span>
                                        HỖ TRỢ KỸ THUẬT
                                    </p>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <span style="color: #31c6fe; display: flex; gap: 4px;"><i class="fa-regular fa-comment-dots"></i>Zalo</span>
                                        0332298573 - Mr.Nguyên Chức
                                    </a>
                                    <p class="header-top__support-title" style="margin-top: 20px;">
                                        <span class="header-top__support-number">03</span>
                                        ĐƯỜNG DÂY PHẢN ÁNH DỊCH VỤ
                                    </p>
                                    <a href="./index.html" class="transition-header-a__hover">
                                        <span style="color: #31c6fe; display: flex; gap: 4px;"><i class="fa-regular fa-comment-dots"></i>Zalo</span>
                                        0869682951 - Mr.Tiến Hiếu
                                    </a>
                                </div>
                            </div>
                        </div>
                        <a href="./news.html#TinCongNghe" class="transition-header-a__hover">Trang tin công nghệ</a>
                        <a href="./index.html" class="header-top__support-heading header-top__support-group">
                            <i class="fa-solid fa-gamepad"></i>
                            TƯ VẤN BUILD PC
                        </a>
                        <a href="./news.html#PhanMemHay" class="transition-header-a__hover">Phần mềm hay</a>
                    </div>
                    <div>
                        ${login
                            ? (login.isLoggedIn
                                ? `<p>Xin chào: <a href="./personalProfile.html?id=${login.idUser}" class="personal-information">${login.user}</a> <span>|</span> <span class="logout" onclick="logout()">Đăng xuất</span></p>`
                                : `<a href="./register.html" class="transition-header-a__hover">Đăng ký</a>
                                    <span>|</span>
                                    <a href="./login.html" class="transition-header-a__hover">Đăng nhập</a>`)
                            : `<a href="./register.html" class="transition-header-a__hover">Đăng ký</a>
                            <span>|</span>
                            <a href="./login.html" class="transition-header-a__hover">Đăng nhập</a>`
                        }
                    </div>
                </div>
            </div>
        </div>
        <div class="header-mid">
            <div class="container">
                <div class="group">
                    <div class="header-main">
                        <a href="./index.html" class="header-logo">
                            <img src="../Logo/LogoWebsite.png" width="169" height="60" alt="TTG" srcset="">
                        </a>
                        <div class="header-search">
                            <form class="search-bar-form" action="">
                                <input class="search-bar-input" type="text" placeholder="Tìm kiếm sản phẩm...">
                                <select class="category" aria-label="Danh mục tìm kiếm">
                                    ${categoryOptionsHTML}
                                </select>
                                <button class="search-bar-btn"><i class="fa-solid fa-magnifying-glass"></i></button>
                            </form>
                            <div class="search-results" style="display: none;"></div>
                            <ul class="search-tags">
                                <li><a href="./index.html" class="transition-header-a__hover">PC Gaming</a></li>
                                <li><a href="./index.html" class="transition-header-a__hover">Linh kiện máy tính</a></li>
                                <li><a href="./index.html" class="transition-header-a__hover">Màn hình</a></li>
                            </ul>
                        </div>
                        <div class="header-featured">
                            <a class="link-featured" href="./index.html">
                                <span class="menu-support"><i class="fa-solid fa-phone"></i></span>
                                <span class="text-header__support">Hotline mua hàng<br>035.251.8829</span>
                            </a>
                            <a class="link-featured" href="./buildPC.html">
                                <span class="menu-support"><i class="fa-solid fa-computer"></i></span>
                                <span class="text-header__support">Xây dựng<br>Cấu hình PC</span>
                            </a>
                            <a class="link-featured" href="./shoppingCart.html">
                                <span class="menu-support">
                                    <i class="fa-solid fa-cart-shopping" style="position: relative; font-size: 17px;">
                                        <span class="js-header-cart-amount"></span>
                                    </i>
                                </span>
                                <span class="text-header__support">Giỏ hàng</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="header-bottom" style="padding-bottom: 12px;">
            <div class="container">
                <div style="display: flex; align-items: center; justify-content: space-between; font-weight: 500;">
                    <div class="header-navbar" style="position: relative;">
                        <button class="navbar-btn">
                            <i class="fa-solid fa-bars"></i>
                            <span style="flex: 1 1 0%;">DANH MỤC SẢN PHẨM</span>
                        </button>
                        <div class="navbar-list">
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">PC GAMING</p>
                                    <i class="fa-solid fa-angle-right"></i>
                                </a>
                                <div class="sub-menu">
                                    <div class="flex-1">
                                        <ul class="sub-list">
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC GAMING GIÁ RẺ</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC STREAM GAME</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC GAMING PREMIUM</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC Core Ultra</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC GAMING CAO CẤP</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC ĐẸP</span>
                                                    </a>
                                                </div>
                                            </li>
                                        </ul>
                                        <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                            <ul class="nav-brand-list">
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Khác</span>
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div class="navbar-banner" style="width: 156px;">
                                        <a href="./index.html" target="_blank">
                                            <img src="../Image/ttgshop-menu-banner-pc-gaming-09012026-1.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">PC WORKSTATION 2D 3D</p>
                                    <i class="fa-solid fa-angle-right"></i>
                                </a>
                                <div class="sub-menu">
                                    <div class="flex-1">
                                        <ul class="sub-list">
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC Machine Learning / AI</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC Architecture - CAD</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC RENDERING</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC 3D DESIGN - Animation</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC PHOTO EDITING</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC VIDEO EDITING</span>
                                                    </a>
                                                </div>
                                            </li>
                                        </ul>
                                        <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                            <ul class="nav-brand-list">
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Khác</span>
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div class="navbar-banner" style="width: 156px;">
                                        <a href="./index.html" target="_blank">
                                            <img src="../Image/ttgshop-menu-banner-pc-wordstation-09012026-1.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">PC AMD GAMING</p>
                                </a>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">PC MINI</p>
                                </a>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">PC VĂN PHÒNG</p>
                                    <i class="fa-solid fa-angle-right"></i>
                                </a>
                                <div class="sub-menu">
                                    <div class="flex-1">
                                        <ul class="sub-list">
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>PC DOANH NGHIỆP WINDOWS BẢN QUYỀN</span>
                                                    </a>
                                                </div>
                                            </li>
                                        </ul>
                                        <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                            <ul class="nav-brand-list">
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Khác</span>
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div class="navbar-banner" style="width: 156px;">
                                        <a href="./index.html" target="_blank">
                                            <img src="../Image/ttgshop-menu-banner-default-09012026-3.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="navbar-item">
                                <a href="./productCategories.html?table=pcAI" class="navbar-link">
                                    <p class="navbar-title">PC AI - TRÍ TUỆ NHÂN TẠO</p>
                                </a>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">Linh kiện máy tính</p>
                                    <i class="fa-solid fa-angle-right"></i>
                                </a>
                                <div class="sub-menu">
                                    <div class="flex-1">
                                        <ul class="sub-list">
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        CPU
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        CPU AMD
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        CPU INTEL
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Mainboard - Bo Mạch Chủ</span>
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Mainboard cho CPU AMD
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Mainboard cho CPU INTEL
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>RAM</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>VGA - Card Màn Hình</span>
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        VGA Nvidia RTX 5000 Series
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        VGA AMD
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        VGA NVIDIA
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Nguồn (PSU)</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Vỏ Case</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Tản Nhiệt</span>
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Tản Nhiệt Nước AIO
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Tản Nhiệt Khí
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Quạt Tản Nhiệt
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Ổ Cứng (SSD, HDD)</span>
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Ổ Cứng HDD
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Ổ Cứng SSD
                                                    </a>
                                                </div>
                                            </li>
                                        </ul>
                                        <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                            <ul class="nav-brand-list">
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/colorful-removebg-preview.png" alt="Colorful" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/brand_corsair_icon_157989.png" alt="Corsair" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/ADATA-Logo.png" alt="ADATA" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>AIGO</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/brand_amd_icon_158022.png" alt="AMD" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/antec.png" alt="Antec" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/86-removebg-preview.png" alt="Apacer" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>ASL</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/asrock-cua-nuoc-nao-2-scaled.png" alt="Asrock" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Centaur</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>César</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/LOGO-COOLER-MASTER_FUJI-1400x700.png" alt="Cooler Master" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Crucial</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/darkFlash__1_-removebg-preview.png" alt="DarkFlash" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/DeepCool_Shop_by_Brand_Logo_1.png" alt="DeepCool" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>EINAREX</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>FPS</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>GAINWARD</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/galax.png" alt="Galax" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div class="navbar-banner" style="width: 156px;">
                                        <a href="./index.html" target="_blank">
                                            <img src="../Image/ttgshop-menu-banner-linh-kien-pc-09012026-1.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">Màn hình máy tính</p>
                                    <i class="fa-solid fa-angle-right"></i>
                                </a>
                                <div class="sub-menu">
                                    <div class="flex-1">
                                        <ul class="sub-list">
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Theo Nhu Cầu
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Cong
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Văn Phòng
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Đồ Họa
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        MÀN HÌNH GAMING
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Màn Hình Theo Kích Thước</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Tần Số Quét Màn Hình</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Độ Phân Giải Màn Hình</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Màn Hình Theo Hãng</span>
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Dark Flash
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Acer
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình AOC
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình BenQ
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Gigabyte
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Dell
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Samsung
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình LG
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình Viewsonic
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình MSI
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình ASUS
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        Màn Hình EDRA
                                                    </a>
                                                </div>
                                            </li>
                                        </ul>
                                        <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                            <ul class="nav-brand-list">
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo//Brand-logo/acer-logo-icon.png" alt="Acer" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/aoc-logo-png_seeklogo-211542.png" alt="AOC" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/benq-removebg-preview.png" alt="Benq" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/dell-1-logo-png-transparent.png" alt="Dell" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>DUAN</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/e-dra_logo-removebg-preview.png" alt="E-dra" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/gigabyte-logo-png_seeklogo-398170.png" alt="Gigabyte" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Lenovo</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/LG-logo.png" alt="LG" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/msi-logo-removebg-preview.png" alt="MSI" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/samsung-logo.png" alt="Samsung" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>SSTC</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Viewsonic</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Khác</span>
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div class="navbar-banner" style="width: 156px;">
                                        <a href="./index.html" target="_blank">
                                            <img src="../Image/ttgshop-menu-banner-default-09012026-3.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">Gaming Gear</p>
                                    <i class="fa-solid fa-angle-right"></i>
                                </a>
                                <div class="sub-menu">
                                    <div class="flex-1">
                                        <ul class="sub-list">
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Thiết Bị Stream</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Bàn Phím</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Chuột</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Tai Nghe Chơi Game</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Tay Cầm Chơi Game</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>GHẾ GAMING</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Micro</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>Phụ Kiện</span>
                                                    </a>
                                                </div>
                                            </li>
                                        </ul>
                                        <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                            <ul class="nav-brand-list">
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>AndaSeat</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>AULA</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/dareu-Logo.png" alt="Dareu" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/e-dra_logo-removebg-preview.png" alt="E-dra" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Elgato</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>HyperX</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/Logitech-Logo.wine.png" alt="Logitech" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Razer</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Steelseries</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>VOICSKY</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Khác</span>
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div class="navbar-banner" style="width: 156px;">
                                        <a href="./index.html" target="_blank">
                                            <img src="../Image/ttgshop-menu-banner-default-09012026-3.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">Loa Máy Tính</p>
                                </a>
                            </div>
                            <div class="navbar-item">
                                <a href="./productCategories.html?table=laptop" class="navbar-link">
                                    <p class="navbar-title">Laptop</p>
                                    <i class="fa-solid fa-angle-right"></i>
                                </a>
                                <div class="sub-menu">
                                    <div class="flex-1">
                                        <ul class="sub-list">
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>LAPTOP GAMING</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>LAPTOP THEO HÃNG</span>
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        LAPTOP ACER
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        LAPTOP MSI
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        LAPTOP HP
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        LAPTOP ASUS
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        LAPTOP DELL
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        LAPTOP LENOVO
                                                    </a>
                                                </div>
                                                <div class="sub-item-2">
                                                    <a href="./index.html" class="sub-item-link">
                                                        LAPTOP GIGABYTE
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>LAPTOP ĐỒ HỌA</span>
                                                    </a>
                                                </div>
                                            </li>
                                            <li class="sub-item">
                                                <div class="sub-item-1">
                                                    <a href="./index.html" class="sub-item-link">
                                                        <span>LAPTOP VĂN PHÒNG</span>
                                                    </a>
                                                </div>
                                            </li>
                                        </ul>
                                        <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                            <ul class="nav-brand-list">
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/acer-logo-icon.png" alt="ACER" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/gigabyte-logo-png_seeklogo-398170.png" alt="Gigabyte" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <span>Lenovo</span>
                                                    </a>
                                                </li>
                                                <li>
                                                    <a href="./index.html" class="nav-brand-item">
                                                        <img src="../Logo/Brand-logo/msi-logo-removebg-preview.png" alt="MSI" style="width: auto; max-height: 38px;">
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <div class="navbar-banner" style="width: 156px;">
                                        <a href="./index.html" target="_blank">
                                            <img src="../Image/ttgshop-menu-banner-default-09012026-3.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="navbar-item">
                                <a class="navbar-link">
                                    <p class="navbar-title">OnSale</p>
                                </a>
                            </div>
                        </div>
                    </div>
                    <a href="./productCategories.html?table=pcGaming" class="transition-header-a__hover" style="display: flex; align-items: center; gap: 4px;">
                        <span style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; background-color: #E8F7FF; border-radius: 50%; color: black;">
                            <i style="display: inline-block; width: 16px; height: 16px; background-size: contain; background-position: center; background-repeat: no-repeat; background-image: url(../Logo/gaming.png);"></i>
                        </span>
                        PC GAMING
                    </a>
                    <a href="./productCategories.html?table=pcWorkstation" class="transition-header-a__hover" style="display: flex; align-items: center; gap: 4px;">
                        <span style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; background-color: #E8F7FF; border-radius: 50%; color: black;">
                            <i style="display: inline-block; width: 16px; height: 16px; background-size: contain; background-position: center; background-repeat: no-repeat; background-image: url(../Logo/settings.png);"></i>
                        </span>
                        PC WORKSTATION 2D 3D
                    </a>
                    <a href="./productCategories.html?table=pcGaming&category=PC AMD Gaming" class="transition-header-a__hover" style="display: flex; align-items: center; gap: 4px;">
                        <span style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; background-color: #E8F7FF; border-radius: 50%; color: black;">
                            <i style="display: inline-block; width: 16px; height: 16px; background-size: contain; background-position: center; background-repeat: no-repeat; background-image: url(../Logo/gaming.png);"></i>
                        </span>
                        PC AMD GAMING
                    </a>
                    <a href="./productCategories.html?table=pcMini" class="transition-header-a__hover" style="display: flex; align-items: center; gap: 4px;">
                        <span style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; background-color: #E8F7FF; border-radius: 50%; color: black;">
                            <i style="display: inline-block; width: 16px; height: 16px; background-size: contain; background-position: center; background-repeat: no-repeat; background-image: url(../Logo/mini.png);"></i>
                        </span>
                        PC MINI
                    </a>
                    <a href="./productCategories.html?table=pcOffice" class="transition-header-a__hover" style="display: flex; align-items: center; gap: 4px;">
                        <span style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; background-color: #E8F7FF; border-radius: 50%; color: black;">
                            <i style="display: inline-block; width: 16px; height: 16px; background-size: contain; background-position: center; background-repeat: no-repeat; background-image: url(../Logo/pc.png);"></i>
                        </span>
                        PC VĂN PHÒNG
                    </a>
                </div>
            </div>
        </div>
    `
})();

(function (){
    document.querySelector('.sticky-header').innerHTML =`
        <div class="container" style="display:flex; justify-content: space-between; align-items:center; gap:16px; height:100%;">
            <div class="header-navbar" style="position: relative;">
                <button class="navbar-btn">
                    <i class="fa-solid fa-bars"></i>
                    <span>DANH MỤC SẢN PHẨM</span>
                </button>
                <div class="navbar-list">
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">PC GAMING</p>
                            <i class="fa-solid fa-angle-right"></i>
                        </a>
                        <div class="sub-menu">
                            <div class="flex-1">
                                <ul class="sub-list">
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC GAMING GIÁ RẺ</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC STREAM GAME</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC GAMING PREMIUM</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC Core Ultra</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC GAMING CAO CẤP</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC ĐẸP</span>
                                            </a>
                                        </div>
                                    </li>
                                </ul>
                                <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                    <ul class="nav-brand-list">
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Khác</span>
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div class="navbar-banner" style="width: 156px;">
                                <a href="./index.html" target="_blank">
                                    <img src="../Image/ttgshop-menu-banner-pc-gaming-09012026-1.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">PC WORKSTATION 2D 3D</p>
                            <i class="fa-solid fa-angle-right"></i>
                        </a>
                        <div class="sub-menu">
                            <div class="flex-1">
                                <ul class="sub-list">
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC Machine Learning / AI</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC Architecture - CAD</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC RENDERING</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC 3D DESIGN - Animation</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC PHOTO EDITING</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC VIDEO EDITING</span>
                                            </a>
                                        </div>
                                    </li>
                                </ul>
                                <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                    <ul class="nav-brand-list">
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Khác</span>
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div class="navbar-banner" style="width: 156px;">
                                <a href="./index.html" target="_blank">
                                    <img src="../Image/ttgshop-menu-banner-pc-wordstation-09012026-1.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">PC AMD GAMING</p>
                        </a>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">PC MINI</p>
                        </a>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">PC VĂN PHÒNG</p>
                            <i class="fa-solid fa-angle-right"></i>
                        </a>
                        <div class="sub-menu">
                            <div class="flex-1">
                                <ul class="sub-list">
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>PC DOANH NGHIỆP WINDOWS BẢN QUYỀN</span>
                                            </a>
                                        </div>
                                    </li>
                                </ul>
                                <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                    <ul class="nav-brand-list">
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Khác</span>
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div class="navbar-banner" style="width: 156px;">
                                <a href="./index.html" target="_blank">
                                    <img src="../Image/ttgshop-menu-banner-default-09012026-3.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="navbar-item">
                        <a href="./productCategories.html?table=pcAI" class="navbar-link">
                            <p class="navbar-title">PC AI - TRÍ TUỆ NHÂN TẠO</p>
                        </a>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">Linh kiện máy tính</p>
                            <i class="fa-solid fa-angle-right"></i>
                        </a>
                        <div class="sub-menu">
                            <div class="flex-1">
                                <ul class="sub-list">
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                CPU
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                CPU AMD
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                CPU INTEL
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Mainboard - Bo Mạch Chủ</span>
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Mainboard cho CPU AMD
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Mainboard cho CPU INTEL
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>RAM</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>VGA - Card Màn Hình</span>
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                VGA Nvidia RTX 5000 Series
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                VGA AMD
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                VGA NVIDIA
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Nguồn (PSU)</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Vỏ Case</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Tản Nhiệt</span>
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Tản Nhiệt Nước AIO
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Tản Nhiệt Khí
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Quạt Tản Nhiệt
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Ổ Cứng (SSD, HDD)</span>
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Ổ Cứng HDD
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Ổ Cứng SSD
                                            </a>
                                        </div>
                                    </li>
                                </ul>
                                <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                    <ul class="nav-brand-list">
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/colorful-removebg-preview.png" alt="Colorful" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/brand_corsair_icon_157989.png" alt="Corsair" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/ADATA-Logo.png" alt="ADATA" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>AIGO</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/brand_amd_icon_158022.png" alt="AMD" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/antec.png" alt="Antec" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/86-removebg-preview.png" alt="Apacer" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>ASL</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/asrock-cua-nuoc-nao-2-scaled.png" alt="Asrock" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Centaur</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>César</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/LOGO-COOLER-MASTER_FUJI-1400x700.png" alt="Cooler Master" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Crucial</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/darkFlash__1_-removebg-preview.png" alt="DarkFlash" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/DeepCool_Shop_by_Brand_Logo_1.png" alt="DeepCool" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>EINAREX</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>FPS</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>GAINWARD</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/galax.png" alt="Galax" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div class="navbar-banner" style="width: 156px;">
                                <a href="./index.html" target="_blank">
                                    <img src="../Image/ttgshop-menu-banner-linh-kien-pc-09012026-1.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">Màn hình máy tính</p>
                            <i class="fa-solid fa-angle-right"></i>
                        </a>
                        <div class="sub-menu">
                            <div class="flex-1">
                                <ul class="sub-list">
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Theo Nhu Cầu
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Cong
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Văn Phòng
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Đồ Họa
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                MÀN HÌNH GAMING
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Màn Hình Theo Kích Thước</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Tần Số Quét Màn Hình</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Độ Phân Giải Màn Hình</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Màn Hình Theo Hãng</span>
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Dark Flash
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Acer
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình AOC
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình BenQ
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Gigabyte
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Dell
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Samsung
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình LG
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình Viewsonic
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình MSI
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình ASUS
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                Màn Hình EDRA
                                            </a>
                                        </div>
                                    </li>
                                </ul>
                                <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                    <ul class="nav-brand-list">
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo//Brand-logo/acer-logo-icon.png" alt="Acer" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/aoc-logo-png_seeklogo-211542.png" alt="AOC" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/benq-removebg-preview.png" alt="Benq" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/dell-1-logo-png-transparent.png" alt="Dell" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>DUAN</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/e-dra_logo-removebg-preview.png" alt="E-dra" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/gigabyte-logo-png_seeklogo-398170.png" alt="Gigabyte" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Lenovo</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/LG-logo.png" alt="LG" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/msi-logo-removebg-preview.png" alt="MSI" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/samsung-logo.png" alt="Samsung" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>SSTC</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Viewsonic</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Khác</span>
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div class="navbar-banner" style="width: 156px;">
                                <a href="./index.html" target="_blank">
                                    <img src="../Image/ttgshop-menu-banner-default-09012026-3.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">Gaming Gear</p>
                            <i class="fa-solid fa-angle-right"></i>
                        </a>
                        <div class="sub-menu">
                            <div class="flex-1">
                                <ul class="sub-list">
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Thiết Bị Stream</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Bàn Phím</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Chuột</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Tai Nghe Chơi Game</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Tay Cầm Chơi Game</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>GHẾ GAMING</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Micro</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>Phụ Kiện</span>
                                            </a>
                                        </div>
                                    </li>
                                </ul>
                                <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                    <ul class="nav-brand-list">
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>AndaSeat</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>AULA</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/dareu-Logo.png" alt="Dareu" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/e-dra_logo-removebg-preview.png" alt="E-dra" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Elgato</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>HyperX</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/Logitech-Logo.wine.png" alt="Logitech" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Razer</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Steelseries</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>VOICSKY</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Khác</span>
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div class="navbar-banner" style="width: 156px;">
                                <a href="./index.html" target="_blank">
                                    <img src="../Image/ttgshop-menu-banner-default-09012026-3.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">Loa Máy Tính</p>
                        </a>
                    </div>
                    <div class="navbar-item">
                        <a href="./productCategories.html?table=laptop" class="navbar-link">
                            <p class="navbar-title">Laptop</p>
                            <i class="fa-solid fa-angle-right"></i>
                        </a>
                        <div class="sub-menu">
                            <div class="flex-1">
                                <ul class="sub-list">
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>LAPTOP GAMING</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>LAPTOP THEO HÃNG</span>
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                LAPTOP ACER
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                LAPTOP MSI
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                LAPTOP HP
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                LAPTOP ASUS
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                LAPTOP DELL
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                LAPTOP LENOVO
                                            </a>
                                        </div>
                                        <div class="sub-item-2">
                                            <a href="./index.html" class="sub-item-link">
                                                LAPTOP GIGABYTE
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>LAPTOP ĐỒ HỌA</span>
                                            </a>
                                        </div>
                                    </li>
                                    <li class="sub-item">
                                        <div class="sub-item-1">
                                            <a href="./index.html" class="sub-item-link">
                                                <span>LAPTOP VĂN PHÒNG</span>
                                            </a>
                                        </div>
                                    </li>
                                </ul>
                                <div class="navbar-brand" style="margin-top: auto; float: left; width: 100%;">
                                    <ul class="nav-brand-list">
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/acer-logo-icon.png" alt="ACER" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/asus_logo_icon_168565.png" alt="ASUS" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/gigabyte-logo-png_seeklogo-398170.png" alt="Gigabyte" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <span>Lenovo</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a href="./index.html" class="nav-brand-item">
                                                <img src="../Logo/Brand-logo/msi-logo-removebg-preview.png" alt="MSI" style="width: auto; max-height: 38px;">
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div class="navbar-banner" style="width: 156px;">
                                <a href="./index.html" target="_blank">
                                    <img src="../Image/ttgshop-menu-banner-default-09012026-3.jpg" alt="Banner" width="156px" height="506px" style="object-fit: cover;">
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="navbar-item">
                        <a class="navbar-link">
                            <p class="navbar-title">OnSale</p>
                        </a>
                    </div>
                </div>
            </div>

            <div class="header-search">
                <form class="search-bar-form" action="">
                    <input class="search-bar-input" type="text" placeholder="Tìm kiếm sản phẩm...">
                    <select class="category" aria-label="Danh mục tìm kiếm">
                        ${categoryOptionsHTML}
                    </select>
                    <button class="search-bar-btn"><i class="fa-solid fa-magnifying-glass"></i></button>
                </form>
                <div class="search-results" style="display: none;"></div>
            </div>

            <div class="header-featured">
                <a class="link-featured" href="./index.html">
                    <span class="menu-support"><i class="fa-solid fa-phone"></i></span>
                    <span class="text-header__support">Hotline mua hàng<br>035.251.8829</span>
                </a>
                <a class="link-featured" href="./index.html">
                    <span class="menu-support"><i class="fa-solid fa-computer"></i></span>
                    <span class="text-header__support">Xây dựng<br>Cấu hình PC</span>
                </a>
                <a class="link-featured" href="./shoppingCart.html">
                    <span class="menu-support">
                        <i class="fa-solid fa-cart-shopping" style="position: relative; font-size: 17px;">
                            <span class="js-header-cart-amount"></span>
                        </i>
                    </span>
                    <span class="text-header__support">Giỏ hàng</span>
                </a>
            </div>
        </div>
    `
})();

(function (){
    document.querySelector('.header-mobile').innerHTML =`
        <div class="container-mobile">
            <div class="header-mobile-top">
                <button class="menu-bars__mobile" onclick="tooggleActive('.global-menu')">
                    <i class="fa-solid fa-bars"></i>
                </button>
                <a href="./index.html"><img src="../Logo/LogoWebsite.png" alt="Logo" width="170"></a>
                <div class="header-mobile__support">
                    <button class="mobile-seach" onclick="tooggleActive('.header-mobile')">
                        <i class="fa-solid fa-magnifying-glass"></i>
                    </button>
                    <a class="link-featured" href="./shoppingCart.html" title="Giỏ hàng">
                        <span class="menu-mobile-support">
                            <i class="fa-solid fa-cart-shopping" style="position: relative; font-size: 17px;">
                                <span class="js-header-cart-amount"></span>
                            </i>
                        </span>
                    </a>
                </div>
            </div>
            <div class="header-mobile-bottom">
                <input type="text" name="" id="" placeholder="Tìm kiếm sản phẩm...">
                <button><i class="fa-solid fa-magnifying-glass"></i></button>
                <div class="search-results" style="display: none;"></div>
            </div>
        </div>
    `
})();

(function (){
    document.querySelector('.global-menu').innerHTML = `
        <div class="global-menu__header">
            <div class="global-menu__header-left">
                ${login
                    ? (login.isLoggedIn
                        ? `<p>Xin chào: <a href="./personalProfile.html?id=${login.idUser}" class="personal-information">${login.user}</a>`
                        : `<i class="fa-regular fa-circle-user" style="font-size: 32px;"></i>
                            <a href="./register.html">Đăng ký</a>
                            /
                            <a href="./login.html">Đăng nhập</a>`)
                    : `<i class="fa-regular fa-circle-user" style="font-size: 32px;"></i>
                        <a href="./register.html">Đăng ký</a>
                        /
                        <a href="./login.html">Đăng nhập</a>`
                }
            </div>
            <i class="fa-solid fa-xmark" onclick="tooggleActive('.global-menu')" style="font-size: 24px;padding: 4px 8px;color: red;"></i>
        </div>
        <div class="global-menu__content">
            <div class="global-menu__item">
                <a href="./buildPC.html" class="global-menu__title" style="color: #205b9e;border-top: 1px solid #e5eaf1;">
                    <i class="global-menu__icon fa-solid fa-wrench"></i>
                    <h2 class="global-menu__heading">Xây dựng cấu hình máy tính</h2>
                </a>
            </div>
            <div class="global-menu__item">
                <div class="global-menu__title" style="color: var(--color-primary);">
                    <i class="global-menu__icon fa-solid fa-layer-group"></i>
                    <h2 class="global-menu__heading">Danh mục sản phẩm</h2>
                </div>
                <div class="global-menu__sub" style="display: block;">
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">PC GAMING</a>
                            <span class="global-menu__sub-icon js-global-menu-child-click">
                                <i class="fa fa-chevron-right"></i>
                            </span>
                        </div>
                        <div class="global-menu__sub-child">
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC GAMING GIÁ RẺ
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC STREAM GAME
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC GAMING PREMIUM
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC Core Ultra
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC GAMING GAMING CAO CẤP
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC ĐẸP
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">PC WORKSTATION 2D 3D</a>
                            <span class="global-menu__sub-icon js-global-menu-child-click">
                                <i class="fa fa-chevron-right"></i>
                            </span>
                        </div>
                        <div class="global-menu__sub-child">
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC Machine Learning / AI
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC Architecture - CAD
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC RENDERING
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC 3D DESIGN - Animation
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC PHOTO EDITING
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC VIDEO EDITING
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">PC AMD GAMING</a>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">PC MINI</a>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">PC VĂN PHÒNG</a>
                            <span class="global-menu__sub-icon js-global-menu-child-click">
                                <i class="fa fa-chevron-right"></i>
                            </span>
                        </div>
                        <div class="global-menu__sub-child">
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        PC DOANH NGHIỆP WINDOWS BẢN QUYỀN
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./productCategories.html?table=pcAI" class="global-menu__sub-title">PC AI - TRÍ TUỆ NHÂN TẠO</a>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">Linh kiện máy tính</a>
                            <span class="global-menu__sub-icon js-global-menu-child-click">
                                <i class="fa fa-chevron-right"></i>
                            </span>
                        </div>
                        <div class="global-menu__sub-child">
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        CPU
                                    </a>
                                    <span class="global-menu__sub-icon js-global-menu-child-click">
                                        <i class="fa fa-chevron-right"></i>
                                    </span>
                                </div>
                                <div class="global-menu__sub-child global-menu__sub-child-2">
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                CPU AMD
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                CPU INTEL
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Mainboard - Bo Mạch Chủ
                                    </a>
                                    <span class="global-menu__sub-icon js-global-menu-child-click">
                                        <i class="fa fa-chevron-right"></i>
                                    </span>
                                </div>
                                <div class="global-menu__sub-child global-menu__sub-child-2">
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Mainboard cho CPU AMD
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Mainboard cho CPU INTEL
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        RAM
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        VGA - Card Màn Hình
                                    </a>
                                    <span class="global-menu__sub-icon js-global-menu-child-click">
                                        <i class="fa fa-chevron-right"></i>
                                    </span>
                                </div>
                                <div class="global-menu__sub-child global-menu__sub-child-2">
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                VGA Nvidia RTX 5000 Series
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                VGA AMD
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                VGA NVIDIA
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Nguồn (PSU)
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Vỏ Case
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Tản nhiệt
                                    </a>
                                    <span class="global-menu__sub-icon js-global-menu-child-click">
                                        <i class="fa fa-chevron-right"></i>
                                    </span>
                                </div>
                                <div class="global-menu__sub-child global-menu__sub-child-2">
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Tản nhiệt nước AIO
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Tản nhiệt khí
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Tản nhiệt nhiệt
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Ổ Cứng (SSD, HDD)
                                    </a>
                                    <span class="global-menu__sub-icon js-global-menu-child-click">
                                        <i class="fa fa-chevron-right"></i>
                                    </span>
                                </div>
                                <div class="global-menu__sub-child global-menu__sub-child-2">
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Ổ cứng HDD
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Ổ cứng SSD
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        GIÁ TREO MÀN HÌNH
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">Màn hình máy tính</a>
                            <span class="global-menu__sub-icon js-global-menu-child-click">
                                <i class="fa fa-chevron-right"></i>
                            </span>
                        </div>
                        <div class="global-menu__sub-child">
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Màn Hình Theo Nhu Cầu
                                    </a>
                                    <span class="global-menu__sub-icon js-global-menu-child-click">
                                        <i class="fa fa-chevron-right"></i>
                                    </span>
                                </div>
                                <div class="global-menu__sub-child global-menu__sub-child-2">
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Cong
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Văn Phòng
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Đồ Họa
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                MÀN HÌNH GAMING
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Màn Hình Theo Kich Thước
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Độ Phân Giải Màn Hình
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Màn Hình Theo Hãng
                                    </a>
                                    <span class="global-menu__sub-icon js-global-menu-child-click">
                                        <i class="fa fa-chevron-right"></i>
                                    </span>
                                </div>
                                <div class="global-menu__sub-child global-menu__sub-child-2">
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Dark Flash
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Acer
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình AOC
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình BenQ
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Gigabyte
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Dell
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Samsung
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình LG
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình Viewsonic
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình MSI
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình ASUS
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                Màn Hình EDRA
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">Gaming Gear</a>
                            <span class="global-menu__sub-icon js-global-menu-child-click">
                                <i class="fa fa-chevron-right"></i>
                            </span>
                        </div>
                        <div class="global-menu__sub-child">
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Thiết Bị Stream
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Bàn phím
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Chuột
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Tai nghe Chơi Game
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Tay cầm chơi game
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        GHẾ GAMING
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Micro
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        Phụ Kiện
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">Loa Máy Tính</a>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./productCategories.html?table=laptop" class="global-menu__sub-title">LAPTOP</a>
                            <span class="global-menu__sub-icon js-global-menu-child-click">
                                <i class="fa fa-chevron-right"></i>
                            </span>
                        </div>
                        <div class="global-menu__sub-child">
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        LAPTOP GAMING
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        LAPTOP THEO HÃNG
                                    </a>
                                    <span class="global-menu__sub-icon js-global-menu-child-click">
                                        <i class="fa fa-chevron-right"></i>
                                    </span>
                                </div>
                                <div class="global-menu__sub-child global-menu__sub-child-2">
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                LAPTOP ACER
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                LAPTOP MSI
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                LAPTOP HP
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                LAPTOP ASUS
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                LAPTOP DELL
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                LAPTOP LENOVO
                                            </a>
                                        </div>
                                    </div>
                                    <div class="global-menu__sub-item">
                                        <div class="global-menu__title">
                                            <a href="./index.html" class="global-menu__sub-title">
                                                LAPTOP GIGABYTE
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        LAPTOP ĐỒ HỌA
                                    </a>
                                </div>
                            </div>
                            <div class="global-menu__sub-item">
                                <div class="global-menu__title">
                                    <a href="./index.html" class="global-menu__sub-title">
                                        LAPTOP VĂN PHÒNG
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="global-menu__sub-item">
                        <div class="global-menu__title">
                            <a href="./index.html" class="global-menu__sub-title">OnSale</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="global-menu__support">
            <div class="global-menu__support-item">
                <i class="global-menu__icon fa-solid fa-square-phone"></i>
                <span>
                    Hotline: 
                    <a href="./index.html">
                        <b style="color: rgb(220 38 38);">0352518829</b>
                    </a>
                    -
                    <a href="./index.html">
                        <b style="color: rgb(220 38 38);">0332298573</b>
                    </a>
                </span>
            </div>
            <a href="./news.html" class="global-menu__support-item">
                <i class="global-menu__icon fa-regular fa-newspaper"></i>
                <span>Tin tức</span>
            </a>
            <a href="./index.html" class="global-menu__support-item">
                <i class="global-menu__icon fa-solid fa-briefcase"></i>
                <span>Liên hệ</span>
            </a>
            <a href="./index.html" class="global-menu__support-item">
                <i class="global-menu__icon fa-solid fa-house-chimney"></i>
                <span>Trang chủ</span>
            </a>
            ${login
                ? (login.isLoggedIn
                    ? `<span class="logout global-menu__support-item" onclick="logout()">
                            <i class="global-menu__icon fa-solid fa-right-from-bracket"></i>
                            Đăng xuất
                        </span>`
                    : '')
                : ''
            }
            
        </div>
    `
})();

function logout(){
    storage.remove('login')
    window.location.href = './index.html';
}
window.logout = logout;

let allProducts = [];

listSearchProduct();

function listSearchProduct() {
    const listApi = ['pcGaming', 'pcMini', 'pcWorkstation', 'pcAI', 'pcOffice', 'computerComponents', 'screen', 'laptop', 'gaminggear'];
    getData(BASE_URL, ...listApi)
        .then(data => {
            allProducts = Object.entries(data).flatMap(([table, items]) =>
                items.map(item => ({ ...item, table }))
            );
            renderSearch(); // nếu người dùng đã gõ trước khi data tải xong
        });
}

const normalize = str =>
    String(str ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();

function filterProducts(keyword, categoryValue) {
    const kw = normalize(keyword);
    if (!kw) return [];

    const [table, category] = categoryValue.split(':');

    return allProducts.filter(item => {
        if (table && item.table !== table) return false;
        if (category && item.category !== category) return false;
        return normalize(item.name).includes(kw);
    });
}

/* ===== State dùng chung cho cả 3 thanh tìm kiếm ===== */
const searchState = { keyword: '', category: '' };

// Đồng bộ giá trị sang các input/select còn lại (bỏ qua phần tử đang gõ)
function syncSearchFields(source) {
    document.querySelectorAll('.search-bar-input').forEach(el => {
        if (el !== source) el.value = searchState.keyword;
    });
    document.querySelectorAll('.category').forEach(el => {
        if (el !== source) el.value = searchState.category;
    });
}

// Chỉ hiện kết quả ở thanh đang active, các thanh khác ẩn
function renderSearch() {
    const hasKeyword = searchState.keyword.trim() !== '';
    const items = hasKeyword
        ? filterProducts(searchState.keyword, searchState.category)
        : [];

    const html = items.length
        ? seachItem(items)
        : `<p class="search-results-empty" style="padding: 12px;">Không tìm thấy sản phẩm phù hợp</p>`;

    document.querySelectorAll('.search-results').forEach(box => {
        box.innerHTML = hasKeyword ? html : '';
        box.style.display = hasKeyword ? 'block' : 'none';
    });
}

function handleSearch(e) {
    const el = e.target;
    if (!el.matches('.search-bar-input, .category')) return;

    if (el.matches('.search-bar-input')) searchState.keyword = el.value;
    else searchState.category = el.value;

    syncSearchFields(el);
    renderSearch();
}

// 'input' chạy cả khi gõ chữ lẫn khi đổi <select>
document.addEventListener('input', handleSearch);

// Focus lại vào thanh nào thì hiện kết quả ở thanh đó
document.addEventListener('focusin', e => {
    if (e.target.matches('.search-bar-input')) renderSearch();
});

// Click ra ngoài thì ẩn kết quả
document.addEventListener('click', e => {
    if (e.target.closest('.header-search, .header-mobile-bottom')) return;
    document.querySelectorAll('.search-results').forEach(box => box.style.display = 'none');
});

// Chặn form submit làm reload trang
document.addEventListener('submit', e => {
    if (e.target.matches('.search-bar-form')) e.preventDefault();
});

function seachItem(items){
    const fmt = n => Math.round(n).toLocaleString('vi-VN') + ' VNĐ';
    return `<div class="search-results-list">
            ${items.map( v => `
                <a href="./productDetails.html?table=${v.table}&id=${v.id}" class="item">
                    <p class="img"><img src="${v.imageList[0]}" width="60"></p>
                    <div class="title"><p class="name">${v.name}</p><p class="price">${fmt(v.price + v.price*v.sale)}</p></div>
                </a>`).join('')}
            </div>
            <a class="search-results-total">Xem tất cả <b>${items.length}</b> kết quả tìm được</a>`
}