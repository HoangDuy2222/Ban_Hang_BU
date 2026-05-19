# Công việc 2: API Đăng ký & Xác thực Email (US-01)

## Mô tả
Xây dựng logic đăng ký tài khoản cho khách hàng mới, bao gồm validation và gửi email xác nhận.

## Yêu cầu
- API POST `/api/auth/register`:
    - Các trường bắt buộc: Họ tên, Số điện thoại, Ngày sinh, Email, Mật khẩu.
    - Validation: Email đúng định dạng, chưa tồn tại; Mật khẩu đủ độ mạnh.
- Tích hợp Mail Service để gửi email chào mừng/xác nhận.
- Mã hóa mật khẩu bằng BCrypt/Argon2.

## Tiêu chí Chấp nhận
- (AC-01) Đăng ký thành công: Tạo tài khoản, gửi email và trả về thông báo.
- (AC-02) Đăng ký thất bại: Trả về lỗi chi tiết cho từng trường.
- Dữ liệu người dùng được lưu chính xác vào DB.
