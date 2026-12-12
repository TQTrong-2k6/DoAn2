function effect(content){
    const colors = ['#007782', '#e20505', '#f59e0b', '#16a34a', '#2563eb'];
    const confetti = Array.from({ length: 36 }, (_, i) => {
        const x = Math.random() * 440 - 220;
        const y = Math.random() * 300 - 120;
        const r = Math.random() * 720 - 360;
        return `<span class="confetti" style="background:${colors[i % colors.length]};--x:${x}px;--y:${y}px;--r:${r}deg"></span>`;
    }).join('');

    return `
        ${confetti}
        <svg class="check" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="46" transform="rotate(-90 50 50)"/>
            <path d="M30 52 L44 66 L72 37"/>
        </svg>
        <div class="info">${content}</div>`;
}

export default function showOrderSuccess(container, bill){
    container.innerHTML = `
        <div class="fx-success fx-page" role="status">
            ${effect(`
                <h2>Đặt hàng thành công!</h2>
                <p>Mã đơn hàng: <b>${bill.id}</b></p>
                <p>Tổng tiền: <b>${Math.round(bill.total).toLocaleString('vi-VN')} VNĐ</b></p>
                <a href="./index.html" class="home">Quay lại trang chủ</a>`)}
        </div>`;
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

let timer;
export function showAddedToCart(){
    document.querySelector('.fx-toast')?.remove();   // bấm liên tục chỉ hiện 1 popup
    clearTimeout(timer);

    document.body.insertAdjacentHTML('beforeend', `
        <div class="fx-success fx-toast" role="status">
            ${effect('<h2>Đã thêm vào giỏ hàng!</h2>')}
        </div>`);
    timer = setTimeout(() => document.querySelector('.fx-toast')?.remove(), 2200);
}

// true: bắt sự kiện trước, không bị stopPropagation ở nơi khác chặn
document.addEventListener('click', e => {
    if (e.target.closest('.p-buy')) showAddedToCart();
}, true);