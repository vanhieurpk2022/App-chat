import { useEffect, useState } from "react";

const NOTIFICATION_STORAGE_KEY = "qmes_settings_notifications";

interface NotificationConfig {
    directMessageNotif: boolean;
    groupMessageNotif: boolean;
    mentionOnlyInGroup: boolean;
    callNotif: boolean;
    friendRequestNotif: boolean;
    soundEnabled: boolean;
    notificationSound: string;
    showMessagePreview: boolean;
    emailDigest: boolean;
    dndEnabled: boolean;
    dndStart: string;
    dndEnd: string;
}

const DEFAULT_NOTIFICATIONS: NotificationConfig = {
    directMessageNotif: true,
    groupMessageNotif: true,
    mentionOnlyInGroup: false,
    callNotif: true,
    friendRequestNotif: true,
    soundEnabled: true,
    notificationSound: "default",
    showMessagePreview: true,
    emailDigest: false,
    dndEnabled: false,
    dndStart: "22:00",
    dndEnd: "07:00",
};

function loadNotificationConfig(): NotificationConfig {
    try {
        const raw = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
        if (!raw) return DEFAULT_NOTIFICATIONS;
        return { ...DEFAULT_NOTIFICATIONS, ...JSON.parse(raw) };
    } catch {
        return DEFAULT_NOTIFICATIONS;
    }
}

export default function NotificationSettings() {
    const [config, setConfig] = useState<NotificationConfig>(() => loadNotificationConfig());
    const [savedNotice, setSavedNotice] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(config));
        } catch {
        }
    }, [config]);

    const triggerNotice = () => {
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2500);
    };

    const updateField = <K extends keyof NotificationConfig>(
        key: K,
        value: NotificationConfig[K]
    ) => {
        setConfig((prev) => ({ ...prev, [key]: value }));
        triggerNotice();
    };

    return (
        <div className="row g-4">
            {savedNotice && (
                <div className="col-12">
                    <div className="alert alert-success py-2 px-3 small m-0">
                        <i className="bi bi-check-circle-fill me-2"></i>
                        Đã lưu cài đặt thông báo.
                    </div>
                </div>
            )}

            <div className="col-lg-8">
                <div className="card-box mb-4">
                    <h6 className="fw-bold mb-1">Thông báo trò chuyện & hoạt động</h6>
                    <p className="text-muted extra-small mb-3">
                        Chọn những hoạt động bạn muốn nhận thông báo ngay lập tức.
                    </p>

                    <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                        <div>
                            <div className="fw-semibold small">Tin nhắn trực tiếp</div>
                            <div className="text-muted extra-small">
                                Nhận thông báo khi có tin nhắn riêng từ đồng đội
                            </div>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.directMessageNotif}
                                onChange={(e) => updateField("directMessageNotif", e.target.checked)}
                            />
                        </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                        <div>
                            <div className="fw-semibold small">Tin nhắn nhóm</div>
                            <div className="text-muted extra-small">
                                Nhận thông báo từ các nhóm dự án bạn tham gia
                            </div>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.groupMessageNotif}
                                onChange={(e) => updateField("groupMessageNotif", e.target.checked)}
                            />
                        </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                        <div>
                            <div className="fw-semibold small">Chỉ báo khi được nhắc tên (@mention)</div>
                            <div className="text-muted extra-small">
                                Giảm làm phiền trong các nhóm đông thành viên
                            </div>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.mentionOnlyInGroup}
                                disabled={!config.groupMessageNotif}
                                onChange={(e) => updateField("mentionOnlyInGroup", e.target.checked)}
                            />
                        </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                        <div>
                            <div className="fw-semibold small">Cuộc gọi thoại & video đến</div>
                            <div className="text-muted extra-small">
                                Đổ chuông và hiển thị cửa sổ cuộc gọi đến
                            </div>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.callNotif}
                                onChange={(e) => updateField("callNotif", e.target.checked)}
                            />
                        </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center py-3">
                        <div>
                            <div className="fw-semibold small">Lời mời kết nối danh bạ</div>
                            <div className="text-muted extra-small">
                                Báo khi có thành viên mới gửi lời mời kết nối
                            </div>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.friendRequestNotif}
                                onChange={(e) => updateField("friendRequestNotif", e.target.checked)}
                            />
                        </div>
                    </div>
                </div>

                <div className="card-box mb-4">
                    <h6 className="fw-bold mb-3">Âm thanh & Hiển thị</h6>

                    <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                        <div>
                            <div className="fw-semibold small">Âm thanh thông báo</div>
                            <div className="text-muted extra-small">
                                Phát âm báo khi nhận tin nhắn mới
                            </div>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.soundEnabled}
                                onChange={(e) => updateField("soundEnabled", e.target.checked)}
                            />
                        </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center py-3 border-bottom gap-3">
                        <div>
                            <div className="fw-semibold small">Kiểu chuông thông báo</div>
                            <div className="text-muted extra-small">
                                Chọn âm thanh báo tin nhắn yêu thích
                            </div>
                        </div>
                        <select
                            className="form-select form-select-sm"
                            style={{ width: "190px" }}
                            value={config.notificationSound}
                            disabled={!config.soundEnabled}
                            onChange={(e) => updateField("notificationSound", e.target.value)}
                        >
                            <option value="default">Mặc định</option>
                            <option value="chime">Chuông gió</option>
                            <option value="bubble">Bọt nước</option>
                            <option value="note">Nốt nhạc ngắn</option>
                        </select>
                    </div>

                    <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
                        <div>
                            <div className="fw-semibold small">Xem trước nội dung tin nhắn</div>
                            <div className="text-muted extra-small">
                                Hiển thị đoạn trích nội dung tin nhắn trên thông báo nổi
                            </div>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.showMessagePreview}
                                onChange={(e) => updateField("showMessagePreview", e.target.checked)}
                            />
                        </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center py-3">
                        <div>
                            <div className="fw-semibold small">Tóm tắt qua Email</div>
                            <div className="text-muted extra-small">
                                Gửi email tổng hợp tin nhắn bị lỡ khi bạn ngoại tuyến
                            </div>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.emailDigest}
                                onChange={(e) => updateField("emailDigest", e.target.checked)}
                            />
                        </div>
                    </div>
                </div>

                <div className="card-box">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                            <h6 className="fw-bold m-0">Lịch Không làm phiền</h6>
                            <p className="text-muted extra-small m-0 mt-1">
                                Tự động tắt âm báo trong khung giờ nghỉ ngơi của bạn.
                            </p>
                        </div>
                        <div className="form-check form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.dndEnabled}
                                onChange={(e) => updateField("dndEnabled", e.target.checked)}
                            />
                        </div>
                    </div>

                    <div className="row g-3 pt-2 border-top">
                        <div className="col-md-6">
                            <label className="form-label small fw-semibold">Bắt đầu từ</label>
                            <input
                                type="time"
                                className="form-control form-control-sm"
                                value={config.dndStart}
                                disabled={!config.dndEnabled}
                                onChange={(e) => updateField("dndStart", e.target.value)}
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label small fw-semibold">Kết thúc lúc</label>
                            <input
                                type="time"
                                className="form-control form-control-sm"
                                value={config.dndEnd}
                                disabled={!config.dndEnabled}
                                onChange={(e) => updateField("dndEnd", e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-lg-4">
                <div className="card-box mb-4">
                    <h6 className="fw-bold mb-2">
                        <i className="bi bi-bell-fill me-1 text-primary"></i> Xem trước thông báo
                    </h6>
                    <p className="text-muted extra-small mb-3">
                        Cách thông báo hiển thị khi có tin nhắn mới gửi đến bạn:
                    </p>

                    <div className="p-3 rounded-3 border bg-light-subtle">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                            <span className="fw-bold small">Nguyễn Mai</span>
                            <span className="text-muted extra-small">Vừa xong</span>
                        </div>
                        <div className="text-muted small">
                            {config.showMessagePreview
                                ? "Chào An! Mình vừa hoàn thiện hướng hình ảnh cho website Mộc..."
                                : "Bạn có 1 tin nhắn mới"}
                        </div>
                    </div>
                </div>

                <div className="card-box">
                    <h6 className="fw-bold mb-2">Trạng thái hiện tại</h6>
                    <div className="d-flex align-items-center gap-2 small">
                        <span
                            className={`badge ${
                                config.dndEnabled
                                    ? "bg-danger-subtle text-danger"
                                    : "bg-success-subtle text-success"
                            }`}
                        >
                            {config.dndEnabled
                                ? `Tắt tiếng (${config.dndStart} - ${config.dndEnd})`
                                : "Đang bật thông báo"}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}