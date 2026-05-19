# Công việc 2: API Đặt hàng & Mã giảm giá (US-03)

## Mô tả
Xây dựng luồng tạo đơn hàng từ giỏ hàng và áp dụng khuyến mãi.

## Yêu cầu
- API POST `/api/orders`: Nhận thông tin giao hàng và tạo đơn ở trạng thái "Chờ duyệt".
- API áp dụng Mã giảm giá: Kiểm tra tính hợp lệ, thời hạn.
- Gửi Email xác nhận hóa đơn sau khi đặt hàng.

## Tiêu chí Chấp nhận
- (AC-02) Mã giảm giá hợp lệ trừ đúng số tiền.
- Đơn hàng được lưu vào DB với đầy đủ chi tiết.
