// Các hằng số text cho tính năng Chat AI và Chat Dược sĩ tư vấn (tách riêng)

export const AUTH_MODAL_TEXTS = {
  title: 'Kết Nối Dược Sĩ',
  subtitle: 'Trò chuyện trực tiếp cùng đội ngũ Dược sĩ chuyên khoa giàu kinh nghiệm của DShop.',
  body: 'Vui lòng đăng nhập tài khoản thành viên để nhắn tin trực tiếp với Dược sĩ và lưu lại lịch sử tư vấn.',
  loginButton: 'Đăng nhập ngay',
  backButton: 'Để sau',
};

export const AI_CHAT_TEXTS = {
  title: 'DSHOP AI',
  subtitle: 'Trợ lý sức khỏe thông minh 24/7',
  disclaimer: 'AI không chẩn đoán hay kê đơn thuốc. Hãy luôn tham khảo ý kiến bác sĩ hoặc dược sĩ chuyên khoa.',
  welcomeTitle: 'Chào bạn! Tôi là DSHOP AI',
  welcomeSubtitle:
    'Tôi có thể giúp bạn tìm sản phẩm theo tên/danh mục, xem khuyến mãi và tra cứu đơn hàng của bạn.',
  placeholder: 'Nhập câu hỏi cho Trợ lý AI...',
  loadingText: 'AI đang phân tích...',
  guestSenderName: 'Khách vãng lai',
  btnDetail: 'Chi tiết',
  triggerLabelClosed: 'Trợ lý AI',
  triggerLabelOpen: 'Đóng AI',
  clearHistoryTooltip: 'Xóa lịch sử cuộc trò chuyện hiện tại',
  deleteConversationTooltip: 'Xóa cuộc trò chuyện này',
  clearAllButtonLabel: 'Xóa tất cả',
  clearAllTooltip: 'Xóa toàn bộ lịch sử trò chuyện AI',
  emptyMessagePreview: 'Chưa có tin nhắn',
  deleteConfirmTitle: 'Xóa cuộc trò chuyện này?',
  deleteConfirmDesc:
    'Toàn bộ tin nhắn trong cuộc trò chuyện này sẽ bị xóa vĩnh viễn và không thể khôi phục.',
  clearAllConfirmTitle: 'Xóa toàn bộ lịch sử AI?',
  clearAllConfirmDesc:
    'Tất cả các cuộc trò chuyện với Trợ lý AI sẽ bị xóa vĩnh viễn và không thể khôi phục.',
  confirmDeleteBtn: 'Xóa',
  cancelDeleteBtn: 'Hủy',
  newChatTooltip: 'Cuộc trò chuyện AI mới',
  historyTooltip: 'Lịch sử cuộc trò chuyện AI',
  historyPanelTitle: 'Các cuộc trò chuyện AI',
  historyEmpty: 'Chưa có cuộc trò chuyện nào trước đó.',
  newChatButtonLabel: 'Tạo mới',
  newChatSuccess: 'Đã tạo cuộc trò chuyện AI mới.',
  newChatError: 'Không thể tạo cuộc trò chuyện mới. Vui lòng thử lại.',
  closeTooltip: 'Đóng cửa sổ chat AI',
  switchToStaffHint: 'Cần tư vấn chuyên sâu? Nhắn Dược sĩ ngay',
  pharmacistShortcutLabel: 'Dược sĩ',

  suggestionChips: [
    'Sản phẩm đang khuyến mãi',
    'Cửa hàng có những danh mục nào?',
    'Kiểm tra đơn hàng của tôi',
    'Thuốc cảm cúm Decolgen',
  ],

  clearHistorySuccess: 'Đã xóa lịch sử cuộc trò chuyện AI.',
  clearAllHistorySuccess: 'Đã xóa toàn bộ lịch sử trò chuyện AI.',
  clearHistoryError: 'Không thể xóa lịch sử trò chuyện. Vui lòng thử lại.',
  rateLimitError: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau 1 phút.',
  sendError: 'Gửi tin nhắn thất bại. Vui lòng thử lại.',
};

export const STAFF_CHAT_TEXTS = {
  title: 'Dược sĩ tư vấn',
  subtitleIdle: 'Sẵn sàng hỗ trợ trực tuyến',
  subtitleWaiting: 'Đang chờ Dược sĩ tiếp nhận...',
  subtitleActivePrefix: 'Dược sĩ',
  subtitleActiveSuffix: 'đang hỗ trợ',
  subtitleClosed: 'Phiên trước đã kết thúc • Nhắn để mở lại',
  bannerDefault: 'Trò chuyện trực tiếp cùng đội ngũ Dược sĩ chuyên khoa DShop. Lịch sử tư vấn được lưu riêng biệt.',
  bannerWaiting: 'Tin nhắn của bạn đã được gửi. Dược sĩ sẽ tiếp nhận và phản hồi trong giây lát.',
  welcomeTitle: 'Xin chào! Đội ngũ Dược sĩ DShop sẵn sàng hỗ trợ',
  welcomeSubtitle: 'Hãy gửi câu hỏi về triệu chứng, liều dùng, tương tác thuốc hoặc sản phẩm bạn đang quan tâm.',
  placeholder: 'Nhập tin nhắn gửi Dược sĩ tư vấn...',
  loadingText: 'Đang gửi tin nhắn...',
  triggerLabelClosed: 'Dược sĩ',
  triggerLabelOpen: 'Đóng chat',
  closeTooltip: 'Đóng cửa sổ chat Dược sĩ',

  quickStarters: [
    'Tôi cần tư vấn liều dùng thuốc',
    'Tư vấn chọn sản phẩm phù hợp',
    'Hỏi về tương tác thuốc đang dùng',
  ],

  sentSuccess: 'Đã gửi tin nhắn tới Dược sĩ tư vấn.',
  productSentSuccess: 'Đã gửi thông tin sản phẩm tới Dược sĩ tư vấn.',
  productSendError: 'Không thể gửi yêu cầu tư vấn sản phẩm lúc này.',
  rateLimitError: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau 1 phút.',
  sendError: 'Gửi tin nhắn thất bại. Vui lòng thử lại.',
};

export const CHAT_COMMON_TEXTS = {
  btnDetail: 'Chi tiết',
  loginRequiredCart: 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.',
  cartAddSuccess: 'Đã thêm sản phẩm vào giỏ hàng!',
  cartAddError: 'Không thể thêm sản phẩm vào giỏ hàng.',
};
