# Công việc 3: API Chi tiết sản phẩm & Logic Giá sỉ/lẻ (US-02)

## Mô tả
Xây dựng API cung cấp thông tin chi tiết một sản phẩm, đặc biệt là cơ chế giá bán sỉ/lẻ linh hoạt.

## Yêu cầu
- API GET `/api/products/:id`:
    - Trả về: Ảnh, Mô tả, Tồn kho, Đánh giá.
    - Bảng giá sỉ: Các mốc số lượng và giá tương ứng.
- Logic tính giá gợi ý dựa trên số lượng khách chọn.

## Tiêu chí Chấp nhận
- (AC-03) Hiển thị động giá sỉ/lẻ khi số lượng thay đổi.
- Trả về đúng thông tin sản phẩm và các sản phẩm liên quan.
