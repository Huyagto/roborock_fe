const fs = require('fs');
const path = require('path');

const fileToFix = 'e:/roborock/roborock_fe/src/features/workbench/views/RoleWorkbenchPage.jsx';

const replacements = {
  '"Them ung vien"': '"Thêm ứng viên"',
  '"Da them ung vien."': '"Đã thêm ứng viên."',
  '"Ghi nhan ung vien moi cho pipeline tuyen dung."': '"Ghi nhận ứng viên mới cho pipeline tuyển dụng."',
  '"Cham cong"': '"Chấm công"',
  '"Bang luong"': '"Bảng lương"',
  '"Tuyen dung"': '"Tuyển dụng"',
  '"Ten Nhan Vien"': '"Tên Nhân Viên"',
  '"Trang thai"': '"Trạng thái"',
  '"Ngay"': '"Ngày"',
  '"Ky luong"': '"Kỳ lương"',
  '"Thuc lanh"': '"Thực lãnh"',
  '"Ho Ten"': '"Họ Tên"',
  '"Vi tri"': '"Vị trí"',
  '"Da cap nhat trang thai phieu loi."': '"Đã cập nhật trạng thái phiếu lỗi."',
  '"Mat hang"': '"Mặt hàng"',
  '"Danh sach dot kiem ke va trang thai xac nhan."': '"Danh sách đợt kiểm kê và trạng thái xác nhận."',
  '"Khach hang"': '"Khách hàng"',
  '"Chi nhanh"': '"Chi nhánh"',
  '"Quan ly"': '"Quản lý"',
  '"Kho"': '"Kho"',
  '"Chuc nang quan ly "': '"Chức năng quản lý "',
  '" cho khoi Nhan su."': '" cho khối Nhân sự."',
  '"Chua co du lieu cho "': '"Chưa có dữ liệu cho "',
  '"Chien dich Marketing"': '"Chiến dịch Marketing"',
  '"Hieu suat & KPI"': '"Hiệu suất & KPI"',
  '"Lead can cham soc"': '"Lead cần chăm sóc"',
  '"Don huy"': '"Đơn hủy"',
  '"Mo ta"': '"Mô tả"',
  '"Warehouse staff va operations manager co the tao transfer moi."': '"Warehouse staff và operations manager có thể tạo transfer mới."',
  '"Service staff co the theo doi, tech staff co the doi trang thai."': '"Service staff có thể theo dõi, tech staff có thể đổi trạng thái."',
  '"Ho ten"': '"Họ tên"',
  '"Chi nhanh"': '"Chi nhánh"',
  '"Chua co du lieu: "': '"Chưa có dữ liệu: "',
  '"Ton: "': '"Tồn: "',
  '" mat hang"': '" mặt hàng"'
};

let content = fs.readFileSync(fileToFix, 'utf8');

for (const [search, replace] of Object.entries(replacements)) {
  content = content.split(search).join(replace);
}

fs.writeFileSync(fileToFix, content);
console.log('Fixed Vietnamese strings in RoleWorkbenchPage.jsx');
