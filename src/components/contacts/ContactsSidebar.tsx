import {
    faBookmark,
    faCircleQuestion,
    faCommentDots,
    faComments,
    faFolderOpen,
    faMoon

} from "@fortawesome/free-regular-svg-icons";

import {
    faSliders,
    faUserGroup,
    faUsers,
    faCircle,
    faStar,
    faUserPlus,
    faPlus
} from "@fortawesome/free-solid-svg-icons";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { NavLink } from "react-router";

export default function LeftSideBar() {
    const iconStyle = {
        width: '42px',
        height: '42px'
    };

    const navClass = ({ isActive }: { isActive: boolean }) =>
        `${isActive ? 'active' : ''} p-2 d-inline-flex align-items-center justify-content-center rounded-3`;

    return (
        <div
            className="d-flex flex-column vh-100 p-3"
            style={{ backgroundColor: "#F0F2ED" }}
        >
            <span
                className="bg-primary mt-3 text-light p-2 d-inline-flex align-items-center justify-content-center rounded-3"
                style={iconStyle}
            >
                <FontAwesomeIcon icon={faCommentDots} className="fs-4" />
            </span>

            <div className="d-flex flex-column gap-3 mt-4">

                <NavLink to="/chat" className={navClass} style={iconStyle}>
                    <FontAwesomeIcon icon={faComments} className="fs-4 chat-icon" />
                </NavLink>

                <NavLink to="/contacts" className={navClass} style={iconStyle}>
                    <FontAwesomeIcon icon={faUserGroup} className="fs-4 chat-icon" />
                </NavLink>

                <span
                    className="p-2 d-inline-flex align-items-center justify-content-center rounded-3"
                    style={iconStyle}
                >
                    <FontAwesomeIcon icon={faFolderOpen} className="fs-4 chat-icon" />
                </span>

                <span
                    className="p-2 d-inline-flex align-items-center justify-content-center rounded-3"
                    style={iconStyle}
                >
                    <FontAwesomeIcon icon={faBookmark} className="fs-4 chat-icon" />
                </span>
            </div>

            <div className="d-flex flex-column gap-3 mt-auto">
                <span
                    className="p-2 d-inline-flex align-items-center justify-content-center rounded-3"
                    style={iconStyle}
                >
                    <FontAwesomeIcon icon={faMoon} className="fs-4 chat-icon" />
                </span>

                <div className="d-flex flex-column gap-3 mb-3">
                    <span
                        className="p-2 d-inline-flex align-items-center justify-content-center rounded-3"
                        style={iconStyle}
                    >
                        <FontAwesomeIcon icon={faCircleQuestion} className="fs-4 chat-icon" />
                    </span>

                    <span
                        className="p-2 d-inline-flex align-items-center justify-content-center rounded-3"
                        style={iconStyle}
                    >
                        <FontAwesomeIcon icon={faSliders} className="fs-4 chat-icon" />
                    </span>

                    <span
                        className="p-2 d-inline-flex align-items-center justify-content-center rounded-circle"
                        style={iconStyle}
                    >
                        <img
                            src="https://png.pngtree.com/png-clipart/20210606/original/pngtree-gray-avatar-placeholder-png-image_6398267.jpg"
                            width="42px"
                            height="42px"
                            alt="Avatar"
                        />
                    </span>
                </div>
            </div>
        </div>
    );
}

interface ContactsSidebarProps {
    category: string;
    contactsCount: number;
    activeCount: number;
    favoriteCount: number;
    groupItems: { name: string; memberCount: number; }[];
    selectedGroup: string | null;
    onCategoryChange: (value: string) => void;
    onSelectGroup: (groupName: string) => void;
    onAddGroup: () => void;
}

export function ContactsSidebar({category, contactsCount, activeCount, favoriteCount, groupItems, selectedGroup,
                                    onCategoryChange, onSelectGroup, onAddGroup}: ContactsSidebarProps) {
    return (
        <aside className="contacts-sidebar">
            <div className="contacts-sidebar-heading">
                <h2>Danh bạ</h2>
                <p>Kết nối trong không gian của bạn</p>
            </div>

            <div className="contacts-menu">
                <button className={`contacts-menu-item ${category === 'all' ? 'selected' : ''}`}
                        onClick={() => onCategoryChange('all')}>
                    <FontAwesomeIcon icon={faUsers} />
                    <span>Tất cả liên hệ</span>
                    <small>{contactsCount}</small>
                </button>

                <button className={`contacts-menu-item ${category === 'active' ? 'selected' : ''}`}
                        onClick={() => onCategoryChange('active')}>
                    <FontAwesomeIcon icon={faCircle} />
                    <span>Đang hoạt động</span>
                    <small>{activeCount}</small>
                </button>

                <button className={`contacts-menu-item ${category === 'favorite' ? 'selected' : ''}`}
                        onClick={() => onCategoryChange('favorite')}>
                    <FontAwesomeIcon icon={faStar} />
                    <span>Yêu thích</span>
                    <small>{favoriteCount}</small>
                </button>

                <button className="contacts-menu-item">
                    <FontAwesomeIcon icon={faUserPlus} />
                    <span>Lời mời kết nối</span>
                    <small>2</small>
                </button>
            </div>

            <div className="contacts-group-heading">
                <span>NHÓM CỦA BẠN</span>
                <button title="Thêm nhóm" onClick={onAddGroup}>
                    <FontAwesomeIcon icon={faPlus} />
                </button>
            </div>

            <div className="contacts-groups">
                {groupItems.map((group, index) => (
                    <button key={group.name} className={selectedGroup === group.name ? 'selected' : ''}
                            onClick={() => onSelectGroup(group.name)}>
                        <i className={`group-dot dot-${index % 3}`} />
                        <span>{group.name}</span>
                        <small>{group.memberCount}</small>
                    </button>
                ))}
            </div>

            <div className="contacts-invite">
                <FontAwesomeIcon icon={faUserPlus} />
                <h4>Cùng nhau làm điều hay</h4>
                <p>Mời đồng đội tham gia và kết nối trong Mầm Studio.</p>
                <button>+ Mời thành viên</button>
            </div>

            <div className="contacts-sync">
                Danh bạ đã được đồng bộ
            </div>
        </aside>
    );
}