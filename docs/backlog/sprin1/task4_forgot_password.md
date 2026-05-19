# Công việc 4: API Quên mật khẩu & Reset (US-01)

## Mô tả
Cung cấp luồng khôi phục quyền truy cập cho người dùng quên mật khẩu qua Email/OTP.

## Yêu cầu
- API POST `/api/auth/forgot-password`: Nhận email và gửi link reset/OTP.
- API POST `/api/auth/reset-password`: Cập nhật mật khẩu mới.

## Tiêu chí Chấp nhận
- (AC-04) Gửi email khôi phục thành công nếu email tồn tại.
- Người dùng có thể đặt lại mật khẩu và đăng nhập được bằng mật khẩu mới.
