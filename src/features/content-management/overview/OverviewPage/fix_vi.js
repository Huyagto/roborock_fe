const fs = require('fs');
const path = require('path');

const fileToFix = 'e:/roborock/roborock_fe/src/features/content-management/overview/OverviewPage/OverviewPage.jsx';

const replacements = {
  '"Trang khuyen mai"': '"Trang khuyến mãi"',
  '"CAu chuyn thng hiu"': '"Câu chuyện thương hiệu"',
  '"Gi>i thiu"': '"Giới thiệu"',
  '"Da luu thay doi san pham."': '"Đã lưu thay đổi sản phẩm."',
  '"Chi hien cac field Product Manager can thao tac cho website client."': '"Chỉ hiện các field Product Manager cần thao tác cho website client."',
  '>Huy<': '>Hủy<',
  '"Da luu danh muc."': '"Đã lưu danh mục."',
  '"Da luu banner."': '"Đã lưu banner."',
  '"Da luu video."': '"Đã lưu video."',
  '"Da luu noi dung section."': '"Đã lưu nội dung section."',
  '>Luu noi dung<': '>Lưu nội dung<',
  '>Xoa<': '>Xóa<'
};

let content = fs.readFileSync(fileToFix, 'utf8');

for (const [search, replace] of Object.entries(replacements)) {
  content = content.split(search).join(replace);
}

fs.writeFileSync(fileToFix, content);
console.log('Fixed Vietnamese strings in OverviewPage.jsx');
