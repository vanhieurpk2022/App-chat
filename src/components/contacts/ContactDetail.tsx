
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {faEllipsis, faUserGroup, faComment, faPhone, faStar, faEnvelope, faBriefcase,
    faLocationDot, faPlus, faChevronRight, faPen } from '@fortawesome/free-solid-svg-icons';
import type { Contact } from './ContactsData';

interface ContactDetailProps {
    contact: Contact | undefined;
    isEditingNote: boolean;
    noteDraft: string;
    onMessage: (id: number) => void;
    onToggleFavorite: (id: number) => void;
    onManageGroups: () => void;
    onStartEditNote: () => void;
    onNoteDraftChange: (value: string) => void;
    onCancelNote: () => void;
    onSaveNote: () => void;
}

export default function ContactDetail({contact, isEditingNote, noteDraft, onMessage, onToggleFavorite, onManageGroups,
                                          onStartEditNote, onNoteDraftChange, onCancelNote, onSaveNote}: ContactDetailProps) {
    return (
        <aside className="contacts-detail">
            <header className="contacts-detail-header">
                <strong>Thông tin liên hệ</strong>
                <button title="Tùy chọn">
                    <FontAwesomeIcon icon={faEllipsis} />
                </button>
            </header>

            {contact && (
                <>
                    <section className="contacts-profile">
                        {contact.avatar ? (
                            <img className="contacts-profile-avatar" src={contact.avatar} alt={contact.name}/>
                        ) : (
                            <div className="contacts-profile-avatar contacts-profile-placeholder">
                                {contact.initials}
                            </div>
                        )}

                        <h2>{contact.name}</h2>
                        <p>{contact.job}</p>

                        <span className="contacts-team-badge">
                            <FontAwesomeIcon icon={faUserGroup} />
                            Mầm Studio
                        </span>

                        <div className="contacts-actions">
                            <button type="button" onClick={() => onMessage(contact.id)}>
                                <FontAwesomeIcon icon={faComment} />
                                Nhắn tin
                            </button>

                            <button className="call-button">
                                <FontAwesomeIcon icon={faPhone} />
                                Gọi điện
                            </button>

                            <button className={`detail-favorite ${contact.favorite ? 'is-favorite' : ''}`}
                                    onClick={() => onToggleFavorite(contact.id)}>
                                <FontAwesomeIcon icon={faStar} />
                            </button>
                        </div>
                    </section>

                    <section className="contacts-info-section">
                        <h4>Thông tin cá nhân</h4>

                        <div className="contacts-info-item">
                            <FontAwesomeIcon icon={faEnvelope} />
                            <div>
                                <small>Địa chỉ email</small>
                                <p>{contact.email}</p>
                            </div>
                        </div>

                        <div className="contacts-info-item">
                            <FontAwesomeIcon icon={faBriefcase} />
                            <div>
                                <small>Bộ phận</small>
                                <p>{contact.department}</p>
                            </div>
                        </div>

                        <div className="contacts-info-item">
                            <FontAwesomeIcon icon={faLocationDot} />
                            <div>
                                <small>Địa điểm & giờ địa phương</small>
                                <p>{contact.location} · 10:42</p>
                            </div>
                        </div>
                    </section>

                    <section className="contacts-common-groups">
                        <div className="contacts-section-title">
                            <h4>Nhóm của liên hệ</h4>
                            <button type="button" onClick={onManageGroups} title="Quản lý nhóm">
                                <FontAwesomeIcon icon={faPlus} />
                            </button>
                        </div>

                        {contact.groups.map((group, index) => (
                            <div className="contacts-common-group" key={group}>
                                <div className={`common-group-avatar group-color-${index}`}>
                                    {group === 'Đội ngũ thiết kế' ? 'TK' : group === 'Dự án Mộc' ? 'M' : 'MS'}
                                </div>

                                <div>
                                    <strong>{group}</strong>
                                    <small>
                                        {group === 'Đội ngũ thiết kế' ? '6 thành viên · Nhóm nội bộ' : '5 thành viên · Dự án'}
                                    </small>
                                </div>
                                <FontAwesomeIcon icon={faChevronRight} />
                            </div>
                        ))}
                    </section>

                    <section className="contacts-note">
                        <div className="contacts-section-title">
                            <h4>Ghi chú riêng</h4>
                            {!isEditingNote && (
                                <button title="Chỉnh sửa ghi chú" onClick={onStartEditNote}>
                                    <FontAwesomeIcon icon={faPen} />
                                </button>
                            )}
                        </div>

                        {isEditingNote ? (
                            <div className="contacts-note-editor">
                                <textarea
                                    value={noteDraft}
                                    onChange={event => onNoteDraftChange(event.target.value)}
                                    placeholder="Nhập ghi chú riêng..." rows={4}/>

                                <div className="contacts-note-actions">
                                    <button type="button" onClick={onCancelNote}>
                                        Hủy
                                    </button>
                                    <button type="button" onClick={onSaveNote}>
                                        Lưu ghi chú
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <p>{contact.note || 'Chưa có ghi chú riêng.'}</p>
                        )}

                        <small>Chỉ bạn nhìn thấy ghi chú này</small>
                    </section>
                </>
            )}
        </aside>
    );
}