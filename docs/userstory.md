**TÀI LIỆU USER STORY - HỆ THỐNG BÁN HÀNG**

- **TỔNG QUAN & BỐI CẢNH**

**Vấn đề (Problem):**

Hiện nay, nhiều cửa hàng kinh doanh vẫn quản lý sản phẩm, đơn hàng, khách hàng và kho hàng bằng phương pháp thủ công như Excel, giấy tờ hoặc trao đổi qua mạng xã hội. Điều này gây khó khăn khi số lượng sản phẩm và đơn hàng ngày càng tăng, đồng thời chưa đáp ứng được nhu cầu mua sắm trực tuyến hiện đại của khách hàng.

Khách hàng cần một hệ thống có thể hỗ trợ tìm kiếm sản phẩm nhanh chóng, xem rõ giá bán, đặt hàng và thanh toán trực tuyến thuận tiện. Trong khi đó, doanh nghiệp cần một nền tảng quản lý tập trung để kiểm soát sản phẩm, tồn kho, đơn hàng, doanh thu và chăm sóc khách hàng hiệu quả hơn.

**Pain Points hiện tại:**

- Quản lý đơn hàng và kho hàng thủ công dễ xảy ra sai sót, thất lạc dữ liệu.
- Khách hàng khó theo dõi trạng thái đơn hàng và lịch sử mua hàng.
- Thông tin giá bán và khuyến mãi chưa minh bạch hoặc cập nhật chậm.
- Thiếu công cụ hỗ trợ khách hàng trực tuyến như chat tư vấn và đánh giá sản phẩm.
- Việc thống kê doanh thu, quản lý khuyến mãi và banner marketing còn mất nhiều thời gian thủ công.

**Giá trị nghiệp vụ** **(Business Value):**

- **Tự động hóa quy trình bán hàng:** Hỗ trợ quản lý sản phẩm, đơn hàng, kho hàng và thanh toán trên cùng một hệ thống.
- **Nâng cao trải nghiệm khách hàng:** Cho phép khách hàng tìm kiếm sản phẩm, đặt hàng, thanh toán và theo dõi đơn hàng nhanh chóng.
- **Hỗ trợ bán sỉ và bán lẻ linh hoạt:** Hiển thị giá sỉ/lẻ theo số lượng và quản lý khách hàng doanh nghiệp hiệu quả.
- **Quản lý dữ liệu tập trung:** Giúp Admin/Nhân viên dễ dàng theo dõi doanh thu, tồn kho và hoạt động kinh doanh.
- **Tăng hiệu quả marketing:** Hỗ trợ quản lý banner, chương trình khuyến mãi và chăm sóc khách hàng trực tuyến.

**Đối tượng (Actor):**

- - **Primary Actor:**

- Khách hàng.
  - - Có thể xem, tìm kiếm các sản phẩm và xem chi tiết từng sản phẩm
      - Thêm sản phẩm vào giỏ hàng, đặt hàng và thanh toán
      - Theo dõi đơn hàng và đánh giá sản phẩm khi đã mua
      - Chat với nhân viên hỗ trợ
      - Quản lý tài khoản của mình
- Khách vãng lai.
  - - Chỉ có thể xem, tìm kiếm các sản phẩm và xem chi tiết từng sản phẩm
      - Thực hiện các chức năng khách hệ thống sẽ yêu cầu đăng nhập
- Nhân viên.
  - - Quản lý đơn hàng.
      - Hỗ trợ khách hàng.
      - Quản lý kho và sản phẩm.
      - Phản hồi đánh giá.
- Quản trị viên (Admin).
  - - Quản trị toàn bộ hệ thống
      - Quản lý tài khoản
      - Quản lý khuyến mãi/ banner
      - Xem các báo cáo thống kê
  - **Secondary Actors**:

- Hệ thống Email
- Cổng thanh toán trực tuyến
- Hệ thống lưu trữ dữ liệu/hình ảnh

**User Story Statement:**

Là một Khách hàng, Nhân viên hoặc Quản trị viên, tôi muốn sử dụng một hệ thống thương mại điện tử hỗ trợ bán hàng online để có thể mua hàng, quản lý sản phẩm, xử lý đơn hàng, theo dõi doanh thu và chăm sóc khách hàng một cách nhanh chóng, chính xác và hiệu quả.

- **LUỒNG HOẠT ĐỘNG**

**USER STORY 01: QUẢN LÝ TÀI KHOẢN KHÁCH HÀNG (ĐĂNG KÝ, ĐĂNG NHẬP,**

- **Luồng Người dùng (User Flow)**
  - **Luồng: Đăng ký tài khoản**

1\. Khách hàng click vào nút "Đăng ký" trên giao diện.

2\. Hệ thống hiển thị form đăng ký với các trường: Họ tên, Số điện thoại, Ngày sinh, Email, Mật khẩu, Nhập lại mật khẩu.

3\. Khách hàng nhập thông tin và click "Đăng ký".

4\. Hệ thống validate:

&nbsp; - Thông tin không được để trống.

&nbsp; - Email đúng định dạng và chưa từng được đăng ký.

&nbsp; - Mật khẩu đủ độ mạnh.

5\. Nếu hợp lệ, hệ thống tạo tài khoản, gửi Email xác nhận đăng ký tài khoản (Tích hợp hệ thống Email).

6\. Nếu không hợp lệ, hệ thống hiển thị thông báo lỗi chi tiết ở dưới mỗi trường.

- 1. **Luồng: Đăng nhập**

1\. Khách hàng nhập Email/Số điện thoại và Mật khẩu tại màn hình Đăng nhập.

2\. Nếu đúng, hệ thống chuyển hướng vào trang chủ với trạng thái đã đăng nhập.

3\. Nếu sai, hiển thị lỗi "Email hoặc mật khẩu không chính xác".

- 1. **Luồng: Thiết lập lại mật khẩu**

1\. Tại màn Đăng nhập/Menu đã đăng nhập, khách hàng click "Quên mật khẩu".

2\. Khách hàng nhập Email/Số điện thoại đã đăng ký.

3\. Hệ thống kiểm tra và gửi email chứa đường link/OTP đặt lại mật khẩu.

4\. Khách hàng tạo mật khẩu mới và xác nhận.

\_**\_**\_**\_**\_\_\_\_

- **Tiêu chí Chấp nhận (Acceptance Criteria)**

**AC-01: Đăng ký thành công**

Given: Người dùng ở form đăng ký và nhập thông tin hợp lệ.

When: Click nút "Đăng ký".

Then: Hệ thống tạo tài khoản mới, gửi email xác nhận và thông báo đăng ký thành công.

**AC-02: Đăng ký thất bại do thiếu thông tin**

Given: Người dùng ở form đăng ký.

When: Bỏ trống một trong các trường và click "Đăng ký".

Then: Hệ thống báo lỗi tương ứng tại các trường bị trống.

**AC-03: Đăng nhập thành công**

Given: Người dùng đã có tài khoản trên hệ thống.

When: Nhập đúng Email và Mật khẩu.

Then: Chuyển hướng người dùng vào trang chủ, hiển thị thông tin profile của họ.

**AC-04: Thiết lập lại mật khẩu qua email**

Given: Người dùng quên mật khẩu và nhập đúng Email đã đăng ký.

When: Yêu cầu khôi phục mật khẩu.

Then: Hệ thống gửi email khôi phục. Sau khi khách đổi mật khẩu thành công, có thể đăng nhập bằng mật khẩu mới.

**USER STORY 02: TÌM KIẾM, KHÁM PHÁ VÀ XEM CHI TIẾT SẢN PHẨM**

- **Luồng Người dùng (User Flow)**
  - **Luồng chính: Xem và lọc sản phẩm**

1\. Khách hàng truy cập Trang chủ.

2\. Hệ thống hiển thị danh mục sản phẩm, banner khuyến mãi và các sản phẩm nổi bật.

3\. Khách hàng có thể nhập từ khóa vào thanh tìm kiếm hoặc chọn lọc theo: Danh mục, Mức giá.

4\. Hệ thống cập nhật danh sách sản phẩm hiển thị dựa theo bộ lọc.

- 1. **Luồng: Xem chi tiết sản phẩm**

1\. Từ danh sách sản phẩm, khách hàng click vào một sản phẩm.

2\. Hệ thống hiển thị trang chi tiết gồm:

&nbsp; - Hình ảnh, thông tin và mô tả chi tiết.

&nbsp; - Số lượng tồn kho.

&nbsp; - Bảng giá bán lẻ và giá bán sỉ theo số lượng (vd: mua 1-10 cái giá A, mua >10 cái giá B).

&nbsp; - Các sản phẩm liên quan và đánh giá của người dùng trước.

3\. Khách hàng có thể chọn số lượng và click "Thêm vào giỏ hàng" (nếu đã đăng nhập) hoặc yêu cầu tư vấn.

\_**\_**\_**\_**\_\_\_\_

- **Tiêu chí Chấp nhận (Acceptance Criteria)**

**AC-01: Xem trang chủ và danh sách**

Given: Khách hàng truy cập website.

When: Trang chủ tải xong.

Then: Hiển thị đầy đủ banner, danh mục và các sản phẩm nổi bật dưới dạng lưới (Grid System).

**AC-02: Tìm kiếm và lọc sản phẩm**

Given: Khách hàng đang ở trang danh sách sản phẩm.

When: Nhập từ khóa tìm kiếm (VD: "Áo sơ mi") hoặc chọn lọc theo khoảng giá.

Then: Hệ thống trả về chính xác danh sách các sản phẩm khớp với tiêu chí. Nếu không có, hiển thị thông báo "Không tìm thấy sản phẩm".

**AC-03: Hiển thị động giá sỉ và lẻ trong trang chi tiết**

Given: Khách hàng xem trang chi tiết sản phẩm.

When: Khách hàng thay đổi số lượng muốn mua.

Then: Hệ thống tự động thay đổi giá hiển thị/gợi ý giá bán sỉ khi số lượng đạt mốc quy định của sản phẩm đó.

**USER STORY 03: QUẢN LÝ GIỎ HÀNG, ĐƠN HÀNG VÀ THANH TOÁN**

- 1. **Luồng Người dùng (User Flow)**
  - **Luồng: Quản lý giỏ hàng**

1\. Khách hàng click "Thêm vào giỏ hàng" tại sản phẩm ở trang chủ hoặc trang chi tiết sản phẩm.

2\. Khách hàng truy cập Giỏ hàng.

3\. Hệ thống hiển thị danh sách sản phẩm, số lượng, giá áp dụng (sỉ hoặc lẻ) và tổng tiền.

4\. Khách hàng có thể: Tăng/giảm số lượng (hệ thống tự tính lại giá sỉ/lẻ nếu đạt mốc), xóa sản phẩm, áp dụng mã giảm giá.

- 1. **Luồng chính: Thanh toán**

1\. Tại giỏ hàng, khách hàng click "Thanh toán".

2\. Khách hàng nhập thông tin giao hàng (Họ tên, SĐT, Địa chỉ).

3\. Khách hàng chọn hình thức thanh toán (Tiền mặt, Chuyển khoản ngân hàng, VNPAY/ZaloPay/MoMo).

4\. Nếu chọn trực tuyến, hệ thống sinh mã giao dịch và chuyển hướng sang cổng thanh toán.

5\. Hệ thống hiển thị thông báo "Đặt hàng thành công" và gửi Email xác nhận hóa đơn.

- 1. **Luồng chính: Đơn hàng**

1\. Tại menu trang chủ, khách hàng click "Đơn hàng"

2\. Hệ thống hiển thị tất cả các đơn hàng, trạng thái của đơn hàng

3\. Khách hàng có thể: click vào buttion "Hủy đơn" để hủy các đơn hàng chưa được xác nhận

4\. Khách hàng nhập thông tin hoàn tiền (Tên, Số điện thoại, Ngân hàng, Tên chủ tài khoản, Số tài khoản) đối với đơn hàng đã thanh toán

5\. Hệ thống hiển thị thông báo "Đã hủy thành công " và chuyển trạng thái đơn hàng Đã hủy/Chờ hoàn tiền

**2\. Tiêu chí Chấp nhận (Acceptance Criteria)**

**AC-01: Tự động tính giá sỉ/lẻ trong giỏ hàng**

Given: Khách hàng có sản phẩm A trong giỏ hàng. Mốc giá sỉ là mua >= 10 cái.

When: Tăng số lượng sản phẩm A từ 9 lên 10.

Then: Hệ thống tự động áp dụng giá sỉ cho sản phẩm A và tính lại tổng tiền giỏ hàng.

**AC-02: Áp dụng mã giảm giá**

Given: Khách hàng nhập mã giảm giá ở giỏ hàng.

When: Click "Áp dụng".

Then: Nếu mã hợp lệ, tổng tiền giảm theo đúng quy định. Nếu mã sai/hết hạn, báo lỗi.

**AC-03: Hủy đơn thành công**

Given: Khách hàng có đơn hàng ở trạng thái "Chờ duyệt".

When: Click nút "Hủy đơn hàng" và xác nhận.

Then: Hệ thống cập nhật trạng thái đơn hàng thành "Đã hủy" và gửi thông báo xác nhận.

**AC-04: Không cho phép hủy đơn**

Given: Đơn hàng không còn ở trạng thái "Chờ xác nhận".

When: Khách hàng truy cập đơn hàng.

Then: Nút "Hủy đơn hàng" không hiển thị hoặc hệ thống báo "Không thể hủy đơn hàng ở trạng thái hiện tại".

**AC-05: Hoàn lại tồn kho khi hủy đơn**

Given: Đơn hàng chứa sản phẩm A với số lượng 5 và kho đã bị trừ.

When: Đơn hàng được hủy thành công.

Then: Hệ thống tự động cộng lại 5 sản phẩm A vào tồn kho.

**AC-06: Hoàn tiền cho thanh toán online**

Given: Đơn hàng đã thanh toán qua VNPAY/MoMo/ZaloPay/... và đủ điều kiện hoàn tiền.

When: Đơn hàng bị hủy.

Then: Hệ thống yêu cầu nhâp thông tin hoàn tiền và chuyển trạng thái hoàn tiền .

**AC-07: Thanh toán trực tuyến thành công**

Given: Khách hàng chọn thanh toán qua VNPAY/MoMo/ZaloPay.

When: Hoàn tất thanh toán trên ứng dụng bên thứ 3.

Then: Hệ thống nhận Webhook, cập nhật đơn hàng thành "Đã thanh toán", gửi email hóa đơn và hiển thị "Thành công" trên màn hình.

**AC-08: Bỏ trống thông tin giao hàng**

Given: Khách hàng ở trang thanh toán.

When: Bỏ trống các trường Tên, SĐT, Địa chỉ và click "Đặt hàng".

Then: Hệ thống báo lỗi yêu cầu nhập đầy đủ thông tin bắt buộc.

**AC-09: Bỏ trống thông tin hoàn tiền**

Given: Khách hàng ở trang nhập thông tin hoàn tiền.

When: Bỏ trống các trường Tên, Số điện thoại, Ngân hàng, Tên chủ tài khoản, Số tài khoản

Then: Hệ thống báo lỗi yêu cầu nhập đầy đủ thông tin bắt buộc.

**USER STORY 04: QUẢN LÝ ĐƠN HÀNG (DÀNH CHO ADMIN VÀ NHÂN VIÊN)**

- **Luồng Người dùng (User Flow)**
  - **Luồng: Xử lý đơn hàng**

1\. Admin/Nhân viên đăng nhập vào hệ thống quản trị.

2\. Vào menu "Quản lý đơn hàng".

3\. Hệ thống hiển thị danh sách đơn hàng với các trạng thái: Chờ duyệt, Đã duyệt, Đang giao, Hoàn thành, Đã hủy, Trả hàng/Hoàn tiền.

4\. Chọn một đơn hàng "Chờ duyệt", xem chi tiết thông tin khách hàng, sản phẩm mua.

5\. Thực hiện duyệt đơn hàng (chuyển trạng thái sang Đã duyệt/Đang chuẩn bị hàng). Hệ thống tự động trừ số lượng tồn kho (nếu chưa trừ).

6\. Admin click "In vận đơn" để xuất file định dạng in để dán lên gói hàng.

7\. Khi giao cho đơn vị vận chuyển, cập nhật thành "Đang giao". Khi giao xong, cập nhật "Hoàn thành".

- 1. **Luồng: Hủy đơn hàng**

1\. Admin/Nhân viên vào "Quản lý đơn hàng".

2\. Chọn đơn hàng chưa xác nhân cần hủy.

3\. Click "Hủy đơn hàng".

4\. Nhập lý do hủy đơn.

5\. Hệ thống cập nhật trạng thái thành "Đã hủy".

6\. Hệ thống tự động:

- Hoàn kho.
- Gửi thông báo cho khách hàng.
- Ghi log lịch sử thao tác.

7\. Đối với khách hàng đã thanh toán: Khách hàng truy cập Đơn hàng phần trạng thái đơn hàng Trả hàng/Hoàn tiền. Khách hàng điền thông tin hoàn tiền và chờ hoàn tiền

- **Tiêu chí Chấp nhận (Acceptance Criteria)**

**AC-01: Cập nhật trạng thái đơn hàng**

Given: Admin đang xem chi tiết đơn hàng ở trạng thái "Chờ duyệt".

When: Chọn chuyển trạng thái sang "Đã duyệt" và lưu.

Then: Trạng thái đơn hàng thay đổi thành "Đã duyệt".

**AC-02: In vận đơn**

Given: Đơn hàng đã được duyệt.

When: Admin click nút "In vận đơn".

Then: Hệ thống xuất ra giao diện in hoặc file PDF chứa thông tin mã vận đơn, người gửi, người nhận và chi tiết hàng hóa.

**AC-03: Xem trạng thái đơn hàng (Khách hàng)**

Given: Khách hàng đăng nhập và vào màn hình "Quản lý đơn hàng" của mình.

When: Xem danh sách đơn hàng.

Then: Khách hàng thấy được chính xác trạng thái hiện tại (Đã duyệt, Đang giao...) mà Admin vừa cập nhật.

## AC-05: Admin hủy đơn hàng

Given: Admin đang xem đơn hàng chưa xác nhận.

When: Click "Hủy đơn hàng" và xác nhận.

Then: Hệ thống cập nhật trạng thái đơn thành "Đã hủy", lưu lịch sử thao tác và gửi thông báo cho khách hàng.

**USER STORY 05: QUẢN LÝ SẢN PHẨM VÀ KHO HÀNG (DÀNH CHO ADMIN/NHÂN VIÊN)**

- **Luồng Người dùng (User Flow)**
  - **Luồng: Quản lý sản phẩm**

1\. Admin vào "Quản lý sản phẩm", click "Thêm sản phẩm".

2\. Nhập các thông tin: Tên, Hình ảnh, Mô tả, Danh mục, Giá bán .

3\. Thiết lập chính sách giá sỉ: Thêm các mốc số lượng (VD: >= 50 sản phẩm thì giá là X).

4\. Nhập số lượng tồn kho ban đầu.

5\. Click "Lưu". Sản phẩm được hiển thị ra ngoài Trang chủ.

6\. Admin có thể tìm kiếm, lọc, chỉnh sửa và xóa sản phẩm đã có.

- 1. **Luồng: Quản lý kho hàng và cảnh báo**

1\. Admin vào "Quản lý kho hàng".

2\. Hệ thống hiển thị danh sách sản phẩm và số lượng tồn hiện tại.

3\. Admin có thể cập nhật cộng/trừ số lượng thủ công khi kiểm kho.

4\. Hệ thống hiển thị nhãn "Sắp hết hàng" (Cảnh báo đỏ) đối với các sản phẩm có tồn kho dưới mức tối thiểu quy định.

\_**\_**\_**\_**\_\_\_\_

**2\. Tiêu chí Chấp nhận (Acceptance Criteria)**

**AC-01: Thêm mới sản phẩm với giá sỉ/lẻ**

Given: Admin điền đầy đủ thông tin sản phẩm và các mốc giá sỉ.

When: Click "Lưu".

Then: Sản phẩm được lưu vào Database và hiển thị thành công ở Frontend cho Khách hàng xem.

**AC-02: Xóa sản phẩm**

Given: Admin có quyền cao nhất.

When: Click "Xóa".

Then: Sản phẩm được xóa khỏi Database và không hiện thị ở Frontend cho Khách hàng xem.

**AC-03: Cảnh báo sắp hết hàng**

Given: Tồn kho tối thiểu quy định là 10. Sản phẩm A có tồn kho là 9.

When: Admin vào trang Quản lý kho hàng.

Then: Sản phẩm A được đánh dấu/cảnh báo nổi bật là "Sắp hết hàng".

**AC-04: Tự động trừ kho**

Given: Một sản phẩm A có số lượng kho = 100.

When: Khách hàng đặt mua thành công 5 sản phẩm A.

Then: Hệ thống tự động cập nhật số lượng tồn kho của sản phẩm A còn 95.

**AC-05: Cập nhật số lượng tồn kho**

Given: Một sản phẩm A có số lượng tồn kho = 100.

When: Admin thêm số lượng 5.

Then: Hệ thống tự động cập nhật số lượng tồn kho của sản phẩm A còn 105.

**USER STORY 06: TƯƠNG TÁC KHÁCH HÀNG (ĐÁNH GIÁ SẢN PHẨM & CHAT TƯ VẤN)**

- **Luồng Người dùng (User Flow)**
  - **Luồng: Chat tư vấn**

1\. Khách hàng click vào biểu tượng Chat trên giao diện.

2\. Nếu click ở trang chủ/menu: Hệ thống tự động gửi lời chào.

3\. Nếu click khi đang xem chi tiết một sản phẩm: Hệ thống tự động gửi link sản phẩm đó vào khung chat kèm lời chào.

4\. Khách hàng nhập câu hỏi.

5\. Admin/Nhân viên nhận được tin nhắn trên giao diện quản trị và phản hồi lại.

6\. Nội dung chat được lưu trữ kể cả khi khách hàng đăng xuất và đăng nhập lại.

- 1. **Luồng: Đánh giá sản phẩm**

1\. Sau khi nhận hàng (Đơn hàng ở trạng thái "Hoàn thành"), khách hàng vào Chi tiết đơn hàng hoặc Chi tiết sản phẩm.

2\. Click "Đánh giá sản phẩm".

3\. Chọn số Sao (1-5) và nhập bình luận.

4\. Click "Gửi". Đánh giá hiển thị trên trang chi tiết sản phẩm.

5\. Khách hàng có thể sửa hoặc xóa đánh giá của chính mình với khoảng thời gian nhất định từ khi đơn hàng hoàn thành.

6\. Admin/Nhân viên có thể vào phần "Quản lý đánh giá" để phản hồi khách hàng hoặc xóa các đánh giá vi phạm chuẩn mực.

- **Tiêu chí Chấp nhận (Acceptance Criteria)**

**AC-01: Tự động gửi thông tin sản phẩm khi chat**

Given: Khách hàng đang ở trang chi tiết Sản phẩm B.

When: Click mở khung Chat.

Then: Hệ thống tự động gửi một tin nhắn chứa link/tên Sản phẩm B vào cuộc hội thoại và một tin nhắn chào tự động.

**AC-02: Đánh giá hợp lệ**

Given: Khách hàng muốn đánh giá sản phẩm.

When: Khách hàng đã mua sản phẩm đó và đơn hàng đã ở trạng thái "Hoàn thành".

Then: Nút "Đánh giá" mới hiển thị và cho phép thực hiện thao tác.

**AC-03: Quản lý đánh giá (Admin)**

Given: Khách hàng đã gửi đánh giá.

When: Admin vào Quản lý đánh giá và nhập nội dung phản hồi.

Then: Phản hồi của Admin hiển thị ngay bên dưới đánh giá của khách hàng trên trang chi tiết sản phẩm.

**USER STORY 07: BÁO CÁO, THỐNG KÊ VÀ QUẢN TRỊ HỆ THỐNG**

- **Luồng Người dùng (User Flow)**
  - **Luồng: Báo cáo & Thống kê**

1\. Admin truy cập Báo cáo & Thống kê.

2\. Hệ thống hiển thị các biểu đồ doanh thu, số lượng đơn hàng, số sản phẩm bán ra theo ngày/tuần/tháng.

3\. Admin có thể chọn bộ lọc từ ngày - đến ngày để kết xuất báo cáo chính xác.

- 1. **Luồng: Khuyến mãi**

1\. Admin vào menu "Quản lý khuyến mãi".

2.Click vào phần Thêm khuyến mãi/ Sửa khuyễn mãi/ Xóa khuyến mãi.

3\. Admin nhập thông tin khuyến mãi, chương trình giảm giá (phần trăm hoặc số tiền), gán cho sản phẩm/danh mục cụ thể, chọn thời gian bắt đầu/kết thúc.

4\. Hệ thống thêm/ sửa/ xóa khuyễn mãi trong database

- 1. **Luồng: Quản lý Tài khoản (Phân quyền)**

1\. Admin vào "Quản lý tài khoản".

2\. Xem danh sách tất cả người dùng (Khách hàng, Nhân viên, Admin).

3\. Admin có thể thêm mới tài khoản nhân viên, phân quyền truy cập, khóa/xóa tài khoản vi phạm.

\_**\_**\_**\_**\_\_\_\_

- **Tiêu chí Chấp nhận (Acceptance Criteria)**

**AC-01: Báo cáo doanh thu chính xác**

Given: Admin đang ở màn hình Báo cáo & Thống kê.

When: Chọn bộ lọc thời gian (Ví dụ: Từ 01/05 đến 31/05).

Then: Hệ thống hiển thị chính xác tổng doanh thu, tổng số đơn và sản phẩm đã bán khớp với dữ liệu trong database.

**AC-02: Hiển thị Banner theo thời gian thực**

Given: Admin thêm mới một Banner A.

When: Click "Lưu" thành công.

Then: Reload Trang chủ phía khách hàng, Banner A ngay lập tức hiển thị.

**AC-03: Áp dụng khuyến mãi**

Given: Admin cài đặt khuyến mãi giảm 10% cho Sản phẩm X, hết hạn vào ngày mai.

When: Khách hàng xem và thêm Sản phẩm X vào giỏ hàng.

Then: Giá sản phẩm hiển thị đã giảm 10%. Sau ngày mai, hệ thống tự động gỡ khuyến mãi và khôi phục giá gốc.