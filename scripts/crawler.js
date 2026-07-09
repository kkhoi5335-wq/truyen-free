// Script tự động lấy truyện từ tieuhatrung.org
const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

// Hàm lấy nội dung 1 chương truyện
async function layChuongTruyen(urlTruyen, soChuong) {
    try {
        console.log(`Đang lấy chương ${soChuong}...`);
        
        // Gửi request đến trang truyện, giả làm trình duyệt để không bị chặn
        const response = await axios.get(urlTruyen, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
        const $ = cheerio.load(response.data);
        
        // Lấy tiêu đề chương - thử nhiều cách
        let tieuDe = $('h1').first().text().trim();
        if (!tieuDe) tieuDe = $('.chapter-title').text().trim();
        if (!tieuDe) tieuDe = $('title').text().trim();
        if (!tieuDe) tieuDe = `Chương ${soChuong}`;
        
        // Lấy nội dung chương - thử nhiều selector
        let noiDung = $('.chapter-content').text().trim();
        if (!noiDung) noiDung = $('#chapter-content').text().trim();
        if (!noiDung) noiDung = $('.reading-content').text().trim();
        if (!noiDung) noiDung = $('article').text().trim();
        
        // Tạo dữ liệu JSON
        const duLieu = {
            tieuDe: tieuDe,
            noiDung: noiDung || 'Nội dung đang cập nhật...',
            thoiGian: new Date().toISOString()
        };
        
        // Lưu vào file
        const duongDan = `truyen/co-gai-tong-tai/chuong-${soChuong}.json`;
        fs.mkdirSync('truyen/co-gai-tong-tai', { recursive: true });
        fs.writeFileSync(duongDan, JSON.stringify(duLieu, null, 2));
        
        console.log(`✅ Đã lưu chương ${soChuong} thành công!`);
    } catch (error) {
        console.error(`❌ Lỗi khi lấy chương ${soChuong}:`, error.message);
    }
}

// Hàm chính
async function main() {
    const urlGoc = 'https://tieuhatrung.org/truyen/nhat-duoc-mot-co-con-gai-tong-tai-vo-ta-con-dem-nao-cung-treu-gheo-ta';
    
    // Lấy 5 chương đầu (bạn có thể tăng số này lên)
    for (let i = 1; i <= 5; i++) {
        const urlChuong = `${urlGoc}/chuong-${i}`;
        await layChuongTruyen(urlChuong, i);
        // Đợi 3 giây giữa các request để tránh bị chặn
        await new Promise(resolve => setTimeout(resolve, 3000));
    }
    
    console.log('🎉 Hoàn thành! Tất cả chương đã được lấy về.');
}

main();
