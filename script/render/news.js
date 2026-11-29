import html from "../core.js";

function getParent(element, selector){ // hàm lấy parentElement cần tìm ngược
    do{
        if(element.parentElement.matches(selector)){
            return element.parentElement;
        }
        element = element.parentElement;
    }while(element.parentElement);
}

document.addEventListener('click', (e) => {
    if(e.target.closest('.news-company')){
        document.querySelector('#TinCongTy').innerHTML = renderAllNew()
    }
    
    const blackFriday = e.target.closest('.black-friday');
    if (!blackFriday) return;

    const clickedTarget = e.target.closest('.art-title, .art-img');
    if (clickedTarget && blackFriday.contains(clickedTarget)){
        getParent(e.target,'.article-home-box').innerHTML = renderNew();
    }
        
})

function renderAllNew(){
    return html`
        <div class="art-items-group flex">
            <article class="art-item" id="black-friday">
                <a class="art-img"><img src="../slide-show/img-new.jpg" alt=""></a>
                <div class="art-text">
                    <a class="art-title">
                        <h3>BLACK FRIDAY  - DEAL XỊN QUÀ TO - GIẢM ĐẾN 30 Triệu Tại TTG SHOP</h3>
                    </a>
                    <time datetime=""><i class="fa-regular fa-clock"></i> 25-11-2026, 10:13 am</time>
                </div>
            </article>
            <article class="art-item">
                <a href="" class="art-img"><img src="../slide-show/img2.jpg" alt=""></a>
                <div class="art-text">
                    <a href="" class="art-title">
                        <h3>THÁNG 9 NÀY - FREESHIP TOÀN QUỐC - MUA PC KHÔNG LO PHÍ SHIP TẠI TTG SHOP</h3>
                    </a>
                    <time datetime=""><i class="fa-regular fa-clock"></i> 31-08-2026, 11:39 am</time>
                </div>
            </article>
            <article class="art-item">
                <a href="" class="art-img"><img src="../slide-show/img8.jpg" alt=""></a>
                <div class="art-text">
                    <a href="" class="art-title">
                        <h3>Chính sách đổi trả 10 ngày hoàn tiền 100%</h3>
                    </a>
                    <time datetime=""><i class="fa-regular fa-clock"></i> 22-05-2026, 4:12 pm</time>
                </div>
            </article>
        </div>
    `
}

function renderNew(){
    return html`
        <h1 style="margin-bottom: 10px;font-size: 28px;font-weight: bold;line-height: 36px;color: #222222;margin: 12px 0 15px;">
            BLACK FRIDAY  - DEAL XỊN QUÀ TO - GIẢM ĐẾN 30 Triệu Tại TTG SHOP
        </h1>
        <div style="font-weight: 300;color: #888;border-bottom: 1px solid #e1e1e1;padding-bottom: 14px;margin-bottom: 15px;">
            <time datetime=""><i class="fa-regular fa-clock"></i> 25-11-2026, 10:13 am</time>
            <span style="margin-left: 30px"><i class="fa-solid fa-comment"></i> 0</span>
            <span style="margin-left: 30px"><i class="fa-solid fa-eye"></i> 36</span>
        </div>
        <div class="article_detail-content static-html ">
            <p><span style="font-family: arial, helvetica, sans-serif; font-size: 14pt; color: #000000;">
                Chào mừng mùa mua sắm lớn nhất trong năm, 
                <strong>TTG SHOP </strong>mang đến chương trình ưu đãi cực khủng 
                <strong>SIÊU SALE BLACK FRIDAY&nbsp; - DEAL XỊN QUÀ TO - GIẢM ĐẾN 30 Triệu                                
                </strong>&nbsp;.&nbsp;Cơ hội vàng để anh em nâng cấp góc gaming và cấu hình làm việc với mức giá không thể tốt hơn!
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif; color: #000000;">
                <strong><img style="max-width: 100%;" src="../slide-show/img-new.jpg"></strong>
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif; color: #000000;">
                <strong>Thời gian: </strong><em>Từ ngày&nbsp;27/11 đến hết ngày 15/12/2026</em>
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif; color: #000000;">
                <strong>Nội dung chương trình:</strong>
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif; color: #000000;">
                Mức ưu đãi đậm sâu dành cho quý khách hàng khi build các dòng PC từ 
                <strong><a style="color: #000000;" href="./productCategories.html?table=pcOffice">PC Văn Phòng</a></strong>&nbsp;đến <strong><a style="color: #000000;" href="./productCategories.html?table=pcWorkstation">PC Đồ Họa</a></strong>, 
                <strong><a style="color: #000000;" href="./productCategories.html?table=pcGaming">PC GAMING </a></strong>, 
                <strong><a style="color: #000000;" href="./productCategories.html?table=pcAI">PC AI</a>&nbsp;</strong>
                cấu hình khủng. Đầu tư một lần, sở hữu máy đời mới hiệu năng cao, chính hãng giá tốt!
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif;">
                <strong>Khi build <span style="color: #ff0000;">PC Từ 10 -20 Triệu : 
                    <span style="color: #000000;">Giảm</span> 300K
                </span> hoặc 
                <span style="color: #ff0000;">Chuột ASUS TUF M3 GEN II</span><br>Khi build 
                <span style="color: #ff0000;">PC Trên 20 - 35 Triệu :&nbsp;
                    <span style="color: #000000;">Giảm</span> 500K
                </span> hoặc 
                <span style="color: #ff0000;">Bàn phím cơ Xiberia XS3100</span> <br>Khi build 
                <span style="color: #ff0000;">PC Trên 35 - 60 Triệu :&nbsp;
                    <span style="color: #000000;">Giảm</span> 800K
                </span> hoặc 
                <span style="color: #ff0000;">Bàn phím cơ VOICSKY PULSE 75</span><br>Khi build 
                <span style="color: #ff0000;">PC Trên 60 - 100 Triệu : 
                    <span style="color: #000000;">Giảm</span>&nbsp;1,5 Triệu
                </span><br>Khi build 
                <span style="color: #ff0000;">PC Trên 100 - 150 Triệu :&nbsp;
                    <span style="color: #000000;">Giảm</span> 2 Triệu
                </span><br>Khi build 
                <span style="color: #ff0000;">PC Trên 150 - 250 Triệu :&nbsp;
                    <span style="color: #000000;">Giảm</span> 5 Triệu
                </span><br>Khi build 
                <span style="color: #ff0000;">PC Trên 250 - 350 Triệu :&nbsp;
                    <span style="color: #000000;">Giảm</span> 10 Triệu
                </span><br>Đặc Biệt Khi build 
                <span style="color: #ff0000;">PC Trên 350 - 600 Triệu :&nbsp;
                    <span style="color: #000000;">Giảm</span> 30 Triệu
                </span></strong>
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif;">
                <strong>
                    <span style="color: #ff0000;">Lưu ý: Số lượng ưu đãi có hạn , KHÔNG áp dụng đồng thời cùng các CTKM khác.</span>
                </strong>
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif; color: #000000;">
                <strong>Địa điểm áp dụng</strong>: Tất cả hệ thống showroom của 
                <a style="color: #000000;" href="./productCategories.html?table=pcGaming">
                    <strong>TTG SHOP</strong>
                </a>
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif; color: #000000;">
                <strong>Hình thức mua hàng</strong>:&nbsp;Áp dụng cho hình thức mua hàng Offline và Online&nbsp;
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif; color: #000000;">
                Hãy liên hệ ngay cho Fanpage của <strong>TTG SHOP&nbsp;</strong> hoặc đến trực tiếp các showroom của 
                <strong>TTG SHOP</strong> 
                tại Hà Nội và TP HỒ CHÍ MINH để được tư vấn cấu hình PC phù hợp và nhận các ưu đãi&nbsp; ngay hôm nay!
            </span></p>
            <p><span style="font-size: 14pt; font-family: arial, helvetica, sans-serif; color: #000000;">
                🏠 Đến với <strong>TTG SHOP</strong>&nbsp;tại địa chỉ:<br>🏢 Showroom: 
                <strong>83-85 Thái Hà, Đống Đa, Hà Nội.</strong><br>🏢 Showroom 2: 
                <strong>Số 83A Cửu Long, Phường 15, Quận 10, TP Hồ Chí Minh</strong><br>Website : https://apexPC.vn/<br>Hotline : 
                <a class="group/featured flex items-center gap-[6px]" style="color: #000000;" href="tel:0986552233">
                    <span class="font-medium">088.697.6868</span>
                </a>
            </span></p>
        </div>
    `
}