import type { SessionStatus, SportType } from "@/types/domain";

export const locale = "vi-VN";

export const messages = {
  app: {
    title: "Pickup",
    description: "Quản lý đăng ký và chia tiền sân cho nhóm thể thao phong trào"
  },
  common: {
    manager: "Quản lý",
    managerArea: "Khu vực quản lý",
    backToDashboard: "Về bảng điều khiển",
    save: "Lưu",
    status: "Trạng thái",
    date: "Ngày",
    time: "Giờ",
    start: "Bắt đầu",
    end: "Kết thúc",
    sport: "Môn chơi",
    venue: "Sân",
    address: "Địa chỉ",
    notes: "Ghi chú",
    players: "Người chơi",
    registrations: "Danh sách đăng ký",
    phone: "Số điện thoại",
    email: "Email",
    password: "Mật khẩu",
    defaultPrice: "Giá mặc định",
    amountDue: "Số tiền cần trả"
  },
  status: {
    open: "Đang mở",
    full: "Đã đủ",
    closed: "Đã khóa",
    completed: "Hoàn tất",
    confirmed: "Đã xác nhận",
    waiting: "Chờ lượt",
    cancelled: "Đã hủy",
    attended: "Đã tham gia",
    absent: "Vắng mặt",
    paid: "Đã trả",
    unpaid: "Chưa trả",
    waived: "Miễn phí"
  },
  sport: {
    Badminton: "Cầu lông",
    Football: "Bóng đá",
    Basketball: "Bóng rổ",
    Tennis: "Tennis",
    Pickleball: "Pickleball",
    Volleyball: "Bóng chuyền"
  },
  home: {
    eyebrow: "Pickup",
    headline: "Đi chơi thể thao không còn loạn tin nhắn.",
    subhead: "Đăng ký nhanh, biết mình đã có suất hay đang chờ, và xem tiền sân dự kiến trước buổi chơi.",
    emptyTitle: "Chưa có buổi chơi sắp tới",
    emptyText: "Quay lại khi quản lý mở buổi chơi mới."
  },
  sessionCard: {
    estimated: "dự kiến"
  },
  sessionDetail: {
    sessions: "Các buổi chơi",
    confirmedCount: "đã xác nhận",
    waitingCount: "đang chờ",
    dueWhenConfirmed: "cần trả khi được xác nhận",
    confirmed: "Đã xác nhận",
    waitingList: "Danh sách chờ",
    firstPlayer: "Hãy là người đầu tiên đăng ký.",
    registerError: "Không thể hoàn tất đăng ký. Kiểm tra thông tin rồi thử lại."
  },
  registration: {
    yourRegistration: "Đăng ký của bạn",
    cancel: "Hủy đăng ký",
    joinTitle: "Tham gia buổi chơi",
    joinText: "Suất xác nhận được lấy trước. Người đăng ký sau khi đủ chỗ sẽ vào danh sách chờ.",
    playerName: "Tên người chơi",
    playerPlaceholder: "Nguyễn An",
    phonePlaceholder: "090...",
    closed: "Buổi chơi đã khóa",
    submit: "Đăng ký"
  },
  fee: {
    courtFee: "Tiền sân",
    confirmed: "Đã xác nhận",
    eachPays: "Mỗi người trả"
  },
  manager: {
    brand: "Quản lý Pickup",
    dashboard: "Bảng điều khiển",
    venues: "Sân chơi",
    logout: "Đăng xuất",
    signIn: "Đăng nhập",
    seedLogin: "Tài khoản mẫu đã được tạo sẵn. Chỉ cần nhập email và mật khẩu để đăng nhập.",
    invalidLogin: "Email hoặc mật khẩu không đúng.",
    enterDashboard: "Vào bảng điều khiển",
    dashboardTitle: "Buổi chơi và thanh toán",
    newSession: "Tạo buổi chơi",
    upcomingSessions: "Buổi sắp tới",
    confirmedPlayers: "Người đã xác nhận",
    unpaidAmount: "Còn chưa thu",
    noSessions: "Chưa có buổi chơi nào.",
    tableSession: "Buổi chơi",
    tableDate: "Ngày",
    tablePlayers: "Người chơi",
    tableFee: "Tiền sân",
    waitingSuffix: "đang chờ",
    addVenueFirst: "Thêm sân trước khi tạo buổi chơi.",
    manageVenues: "Quản lý sân",
    lock: "Khóa",
    complete: "Hoàn tất",
    addVenue: "Thêm sân",
    savedVenues: "Sân đã lưu",
    noVenues: "Chưa có sân nào."
  },
  forms: {
    title: "Tiêu đề",
    maxPlayers: "Số người tối đa",
    courtFee: "Tiền sân",
    saveSession: "Lưu buổi chơi",
    venueName: "Tên sân",
    saveVenue: "Lưu sân"
  },
  playerList: {
    empty: "Chưa có ai đăng ký.",
    payment: "Thanh toán"
  },
  loading: {
    errorTitle: "Có lỗi xảy ra",
    tryAgain: "Thử lại"
  },
  api: {
    sessionNotFound: "Không tìm thấy buổi chơi"
  },
  database: {
    missingUri: "Chưa cấu hình MONGODB_URI. Sao chép .env.example thành .env.local rồi thêm MongoDB Atlas URI."
  },
  seed: {
    complete: "Đã tạo dữ liệu mẫu",
    managerEmail: "Email quản lý"
  }
} as const;

export type MessageKey = string;

export function t(key: MessageKey) {
  return key.split(".").reduce<unknown>((value, part) => {
    if (typeof value === "object" && value !== null && part in value) {
      return (value as Record<string, unknown>)[part];
    }
    return key;
  }, messages) as string;
}

export function statusLabel(status: SessionStatus | "confirmed" | "waiting" | "cancelled" | "attended" | "absent" | "paid" | "unpaid" | "waived") {
  return messages.status[status];
}

export function sportLabel(sport: SportType | string) {
  return messages.sport[sport as SportType] ?? sport;
}

export const sportOptions = Object.keys(messages.sport) as SportType[];
