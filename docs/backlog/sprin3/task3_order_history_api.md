# Công việc 3: API Lịch sử Đơn hàng & Hủy đơn (US-03)

## Mô tả
Quản lý trạng thái đơn hàng phía khách hàng, bao gồm luồng hủy đơn và hoàn tiền.

## Yêu cầu
- API GET `/api/orders/my`: Lấy danh sách đơn hàng của khách.
- API POST `/api/orders/:id/cancel`:
    - Chỉ cho phép khi đơn hàng ở trạng thái "Chờ xác nhận".
    - Yêu cầu thông tin hoàn tiền nếu đã thanh toán.
- Logic cộng lại tồn kho sau khi hủy.

## Tiêu chí Chấp nhận
- (AC-03) Hủy đơn thành công: Cập nhật trạng thái và thông báo.
- (AC-05) Số lượng sản phẩm trong kho được khôi phục chính xác.
