# Công việc 3: API Đăng nhập & JWT Token (US-01)

## Mô tả
Xây dựng hệ thống xác thực người dùng sử dụng JWT để duy trì trạng thái đăng nhập.

## Yêu cầu
- API POST `/api/auth/login`: Nhận Email/SĐT và Mật khẩu.
- Cấp phát Access Token và Refresh Token.
- Middleware kiểm tra token cho các request cần bảo mật.

## Tiêu chí Chấp nhận
- (AC-03) Đăng nhập thành công: Trả về Token và thông tin Profile.
- Đăng nhập thất bại: Thông báo "Email hoặc mật khẩu không chính xác".
