# Product

## Register

product

## Users

Nhân viên kho, giám sát cửa hàng, Operations, chăm sóc khách hàng, kỹ thuật viên và BOD sử dụng hệ thống trong ca vận hành nghiệp vụ. Họ cần xử lý nhiều hồ sơ, trạng thái và ngoại lệ chính xác trong thời gian ngắn, thường làm việc liên tục nhiều giờ.

## Product Purpose

RoboPremium là hệ thống quản trị bán hàng và vận hành đa chi nhánh. Giao diện phải giúp người quản lý nhận biết việc cần làm, ra quyết định đúng thẩm quyền và hoàn tất nghiệp vụ với ít thao tác nhất mà vẫn giữ được lịch sử, trách nhiệm và khả năng kiểm tra.

Tài liệu nguồn đầy đủ về vai trò, phạm vi luận văn, trạng thái và giới hạn nghiệp vụ nằm tại [`../PRODUCT.md`](../PRODUCT.md). Khi hai tệp khác nhau, phần nghiệp vụ trong tệp nguồn cấp dự án được ưu tiên; tệp này bổ sung yêu cầu thiết kế frontend.

## Required Business Workflows

Frontend phải thể hiện đầy đủ và không cho người dùng hiểu nhầm các chuỗi nghiệp vụ sau:

- Phiên và phân quyền: đăng nhập/refresh/logout, lấy permission, route access và branch scope; giao diện chỉ ẩn/hiện thao tác, backend mới là nơi quyết định cuối cùng.
- Nội dung và catalog: Product Manager cập nhật category, product, variant, image, banner, video và page section; client chỉ đọc nội dung đủ điều kiện hiển thị.
- Hồ sơ khách hàng: người dùng chỉ quản lý profile của chính mình, luôn có profile mặc định và không được xóa profile duy nhất; Customer Service/POS dùng luồng customer workbench riêng khi phục vụ tại quầy.
- Đơn online: Customer checkout tạo `PENDING_CONFIRMATION`; Customer Service/Supervisor xác nhận và chuyển chuẩn bị; Warehouse pick, trừ tồn, gán serial và bàn giao giao vận; Customer theo dõi trạng thái.
- Thanh toán điện tử: tạo payment attempt, chuyển sang cổng, nhận callback/IPN đã xác minh và đối soát attempt treo; trạng thái payment phải hiển thị riêng với trạng thái đơn.
- POS: POS Staff tạo/thu tiền; Warehouse chỉ xuất đơn `PAID`; sau xuất kho đơn mới `COMPLETED`; hủy trước xuất phải giải phóng reservation.
- Allocation: hàng mới từ transfer/goods receipt tạo đề xuất cho đơn khách đang chờ; Warehouse xác nhận hoặc hủy trước khi reserve/consume.
- Điều chuyển: Supervisor kho nguồn duyệt, Warehouse nguồn xuất, Operations điều phối, Supervisor kho đích phân công, đúng Warehouse Staff được giao mới nhận; chênh lệch do Operations xử lý.
- Kiểm kê: Warehouse đếm và gửi; Supervisor/Operations review, yêu cầu đếm lại hoặc xác nhận; chỉ post mới điều chỉnh tồn và có thể tự sinh yêu cầu thiếu hàng.
- Bổ sung hàng: Warehouse báo thiếu, Supervisor duyệt, Operations kiểm tra nguồn nội bộ; chỉ khi không phù hợp mới trình procurement lên BOD.
- Mua và nhận hàng: BOD xử lý PO với nhà cung cấp; Supervisor phân công người nhận; đúng Warehouse Staff được giao mới đếm/QC/post để tăng tồn, cấp allocation và hoàn tất shortage/procurement.
- Khiếu nại/hỗ trợ: Customer tạo ticket; Customer Service tiếp nhận, yêu cầu bổ sung, giải quyết hoặc chuyển Technical; ticket đã giải quyết mới được đóng.
- Hồ sơ khách hàng: `RETURN`, `EXCHANGE` và `WARRANTY` là ba loại riêng, luôn gắn đúng khách hàng, đơn đã hoàn tất, dòng sản phẩm và serial khi bắt buộc.
- Bảo hành còn hạn: nhận sản phẩm, xác minh serial, Technical kiểm tra; nếu đủ điều kiện đổi thì Store Supervisor duyệt trước khi Warehouse xuất sản phẩm thay thế.
- Bảo hành không phát hiện lỗi hoặc bị từ chối: sản phẩm chuyển sang sẵn sàng trả khách; khách xác nhận nhận lại để hoàn tất.
- Bảo hành hết hạn gửi nhà cung cấp: Technical kết luận, Customer xác nhận đồng ý, Warehouse tạo hồ sơ; hồ sơ phải qua Supervisor, Operations và BOD trước khi xuất.
- Sửa ngoài bảo hành: Technical đề xuất; lần lượt Supervisor, Operations và BOD duyệt; Technical bàn giao cho Warehouse; Warehouse gửi sửa, nhận lại và bàn giao khách.
- Hàng lỗi độc lập: Technical ghi diagnostic và phân loại; hàng lỗi có thể sửa, bảo hành nhà cung cấp, xử lý hủy hoặc đưa vào supplier return theo đúng quyền.
- Trả hàng lỗi nhà cung cấp: Warehouse tạo và gửi; Supervisor duyệt; Operations thẩm định; BOD duyệt; Warehouse đóng gói/xuất; Operations đối soát; Warehouse nhận hàng thay thế nếu có.

Mỗi màn hình workflow phải hiển thị role đang chịu trách nhiệm, trạng thái hiện tại, hành động hợp lệ, bằng chứng bắt buộc, cấp nhận việc tiếp theo và lý do khi hồ sơ bị trả lại. Không hiển thị đường tắt vượt cấp.

## Known Workflow Gaps

- Kiểm tra payment điện tử thành công trước khi xác nhận đơn online hiện bị đặt nhầm trong service procurement.
- Luồng pick online đang chuyển thẳng `PREPARING -> SHIPPING`; `READY_TO_SHIP` tồn tại trong validation/route nhưng bị bỏ qua trong luồng chính.
- Hoàn tất giao COD chưa cập nhật payment COD từ `PENDING` sang `SUCCEEDED` trong cùng luồng.
- Các endpoint shipper mock chưa có permission chuyên biệt ngoài yêu cầu đăng nhập.
- Biểu mẫu bảo hành phía Customer hiện tạo `CustomerTicket`, chưa tự chuyển thành `AfterSalesCase`.
- Bộ lọc ticket hiện có thể làm `PRODUCT_FAULT` và một số loại hỗ trợ không vào đúng hàng đợi chuyên viên.
- Luồng `RETURN/EXCHANGE` tổng quát chưa gọi hàm hạch toán sản phẩm nhận vào kho lỗi.
- Escalation hàng lỗi lên cấp trên chủ yếu dùng notification/audit, chưa có model trạng thái escalation độc lập.
- Hoàn tiền after-sales hiện là sandbox.

## Brand Personality

Rõ ràng, chuyên nghiệp, điềm tĩnh. Tham khảo tính kỷ luật, độ sắc nét và khả năng đọc của Vercel Dashboard, nhưng giữ nhận diện đỏ–đen–trắng hiện có của RoboPremium.

## Anti-references

Không giống giao diện AI tạo hàng loạt: không lạm dụng card, bo góc lớn, gradient, glassmorphism, shadow mềm rộng, metric trang trí, icon vô nghĩa hoặc chuyển động phô diễn. Không biến mọi nội dung thành các khối nổi giống nhau. Không hy sinh mật độ thông tin và khả năng đọc để tạo cảm giác “hiện đại”.

## Design Principles

- Công việc quan trọng và action tiếp theo phải nhìn thấy ngay.
- Giảm số lần click nhưng không bỏ qua bước duyệt hoặc xác nhận vật lý.
- Dùng cấu trúc, khoảng trắng, đường phân cách và typography để tạo phân cấp trước khi dùng card.
- Một pattern cho một loại thao tác trên mọi vai trò; trạng thái và quyền luôn rõ ràng.
- Tối ưu cho thời gian sử dụng dài: tương phản vừa đủ, chữ dễ đọc, mật độ ổn định và không gây nhiễu thị giác.

## Accessibility & Inclusion

Đạt WCAG AA: keyboard navigation đầy đủ, focus rõ, contrast phù hợp, không chỉ dùng màu để truyền trạng thái, hỗ trợ reduced motion và responsive cho màn hình laptop/tablet.
