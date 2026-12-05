import {useMemo, useState, type FormEvent} from 'react';
import { useNavigate } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faUserPlus,
} from '@fortawesome/free-solid-svg-icons';

import LeftSideBar from '../utils/LeftSideBar';
import { ContactsSidebar } from './ContactsSidebar';
import ContactSearch from './ContactSearch';
import ContactsList from './ContactsList';
import ContactDetail from './ContactDetail';
import { contactsData, type Contact } from './ContactsData';
import './Contacts.css';

const PAGE_SIZE = 10;

export default function Contacts() {
    const [contacts, setContacts] = useState<Contact[]>(contactsData);
    const [selectedId, setSelectedId] = useState<number>(1);
    const [search, setSearch] = useState('');
    const [department, setDepartment] = useState('Tất cả');
    const [status, setStatus] = useState('Tất cả');
    const [category, setCategory] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditingNote, setIsEditingNote] = useState(false);
    const [noteDraft, setNoteDraft] = useState('');
    const [sortBy, setSortBy] = useState('default');
    const [groups, setGroups] = useState<string[]>(() => Array.from(new Set(contactsData.flatMap(contact => contact.groups))));
    const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [groupError, setGroupError] = useState('');
    const [isManageGroupsOpen, setIsManageGroupsOpen] = useState(false);
    const [groupDraft, setGroupDraft] = useState<string[]>([]);
    const navigate = useNavigate();

    const selectedContact = contacts.find(item => item.id === selectedId) ?? contacts[0];

    const filteredContacts = useMemo(() => {
        return contacts.filter(contact => {
            const keyword = search.toLowerCase();

            const matchesSearch =
                contact.name.toLowerCase().includes(keyword) ||
                contact.email.toLowerCase().includes(keyword) ||
                contact.department.toLowerCase().includes(keyword);

            const matchesDepartment =
                department === 'Tất cả' || contact.department === department;

            const matchesStatus =
                status === 'Tất cả' || contact.status === status;

            const matchesCategory =
                category === 'all' ||
                (category === 'active' && contact.status === 'Đang hoạt động') ||
                (category === 'favorite' && contact.favorite);

            const matchesGroup =
                selectedGroup === null || contact.groups.includes(selectedGroup);

            return (matchesSearch && matchesDepartment && matchesStatus && matchesCategory && matchesGroup);
        });
    }, [contacts, search, department, status, category, selectedGroup]);

    const sortedContacts = useMemo(() => {
        const result = [...filteredContacts];
        switch (sortBy) {
            case 'name-asc':
                result.sort((a, b) =>
                    a.name.localeCompare(b.name, 'vi')
                );
                break;
            case 'name-desc':
                result.sort((a, b) =>
                    b.name.localeCompare(a.name, 'vi')
                );
                break;
            case 'department':
                result.sort((a, b) =>
                    a.department.localeCompare(b.department, 'vi')
                );
                break;
            case 'status':
                result.sort((a, b) =>
                    a.status.localeCompare(b.status, 'vi')
                );
                break;
            default:
                break;
        }
        return result;
    }, [filteredContacts, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filteredContacts.length / PAGE_SIZE));

    const pageContacts = sortedContacts.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    const changeCategory = (value: string) => {
        setCategory(value);
        setSelectedGroup(null);
        setCurrentPage(1);
    };

    const handleSelectGroup = (groupName: string) => {
        setSelectedGroup(groupName);
        setCategory('all');
        setCurrentPage(1);
    };

    const toggleFavorite = (id: number) => {
        setContacts(prev =>
            prev.map(contact =>
                contact.id === id
                    ? { ...contact, favorite: !contact.favorite }
                    : contact
            )
        );
    };

    const handleSaveNote = () => {
        if (!selectedContact) return;

        setContacts(prev =>
            prev.map(contact =>
                contact.id === selectedContact.id
                    ? { ...contact, note: noteDraft.trim() }
                    : contact
            )
        );

        setIsEditingNote(false);
    };

    const handleCancelNote = () => {
        setNoteDraft(selectedContact?.note ?? '');
        setIsEditingNote(false);
    };

    const handleAddContact = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        const name = String(formData.get('name') || '').trim();
        const email = String(formData.get('email') || '').trim();
        const job = String(formData.get('job') || '').trim();
        const department = String(formData.get('department') || '');
        const location = String(formData.get('location') || '').trim();

        if (!name || !email || !job || !department || !location) {
            return;
        }

        const initials = name
            .split(/\s+/)
            .map(word => word[0])
            .slice(-2)
            .join('')
            .toUpperCase();

        const newContact: Contact = {
            id: Math.max(0, ...contacts.map(contact => contact.id)) + 1, name, email, job, department,
            status: 'Đang hoạt động', location, avatar: '', initials, favorite: false, groups: [], note: ''
        };

        setContacts(prev => [newContact, ...prev]);

        // Chuyển về danh sách tất cả liên hệ
        setCategory('all');
        setSearch('');
        setDepartment('Tất cả');
        setStatus('Tất cả');
        setCurrentPage(1);

        // Chọn liên hệ vừa tạo
        setSelectedId(newContact.id);

        // Đóng biểu mẫu
        setIsAddModalOpen(false);
    };

    const handleCreateGroup = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const groupName = newGroupName.trim();
        if (!groupName) {
            setGroupError('Vui lòng nhập tên nhóm.');
            return;
        }
        const isDuplicate = groups.some(
            group => group.toLowerCase() === groupName.toLowerCase()
        );
        if (isDuplicate) {
            setGroupError('Tên nhóm này đã tồn tại.');
            return;
        }
        setGroups(prev => [...prev, groupName]);
        setNewGroupName('');
        setGroupError('');
        setIsGroupModalOpen(false);
    };

    const handleOpenManageGroups = () => {
        if (!selectedContact) return;

        // Lấy các nhóm mà liên hệ hiện tại đang tham gia
        setGroupDraft([...selectedContact.groups]);
        setIsManageGroupsOpen(true);
    };

    const handleSaveContactGroups = () => {
        if (!selectedContact) return;

        setContacts(prev =>
            prev.map(contact =>
                contact.id === selectedContact.id
                    ? { ...contact, groups: [...groupDraft] }
                    : contact
            )
        );

        setIsManageGroupsOpen(false);
    };

    const activeCount = contacts.filter(
        item => item.status === 'Đang hoạt động'
    ).length;

    const favoriteCount = contacts.filter(item => item.favorite).length;

    const groupItems = groups.map(group => ({
        name: group,
        memberCount: contacts.filter(contact =>
            contact.groups.includes(group)
        ).length
    }));

    return (
        <div className="contacts-app">

            <div className="contacts-main-sidebar">
                <LeftSideBar isUser={true} />
            </div>

            <ContactsSidebar
                category={category}
                contactsCount={contacts.length}
                activeCount={activeCount}
                favoriteCount={favoriteCount}
                groupItems={groupItems}
                selectedGroup={selectedGroup}
                onCategoryChange={changeCategory}
                onSelectGroup={handleSelectGroup}
                onAddGroup={() => {setNewGroupName('');setGroupError('');setIsGroupModalOpen(true);}}
            />

            <main className="contacts-center">

                <header className="contacts-center-header">
                    <div>
                        <strong>
                            {selectedGroup ? selectedGroup
                                : category === 'all' ? 'Tất cả liên hệ'
                                    : category === 'active' ? 'Đang hoạt động'
                                        : 'Yêu thích'}
                        </strong>
                        <span className="contacts-total">{filteredContacts.length}</span>
                    </div>

                    <button className="contacts-add-button" onClick={() => setIsAddModalOpen(true)}>
                        <FontAwesomeIcon icon={faUserPlus} />
                        Thêm liên hệ
                    </button>
                </header>

                <ContactSearch
                    search={search}
                    onSearchChange={value => {
                        setSearch(value);
                        setCurrentPage(1);
                    }}
                    department={department}
                    onDepartmentChange={value => {
                        setDepartment(value);
                        setCurrentPage(1);
                    }}
                    status={status}
                    onStatusChange={value => {
                        setStatus(value);
                        setCurrentPage(1);
                    }}
                    sortBy={sortBy}
                    onSortChange={value => {
                        setSortBy(value);
                        setCurrentPage(1);
                    }}
                />

                <ContactsList
                    pageContacts={pageContacts}
                    selectedId={selectedId}
                    filteredCount={filteredContacts.length}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={PAGE_SIZE}
                    onSelect={setSelectedId}
                    onToggleFavorite={toggleFavorite}
                    onPageChange={setCurrentPage}
                />
            </main>

            <ContactDetail
                contact={selectedContact}
                isEditingNote={isEditingNote}
                noteDraft={noteDraft}
                onMessage={id => {navigate(`/chat?contactId=${encodeURIComponent(String(id))}`);}}
                onToggleFavorite={toggleFavorite}
                onManageGroups={handleOpenManageGroups}
                onStartEditNote={() => {setNoteDraft(selectedContact?.note ?? '');setIsEditingNote(true);}}
                onNoteDraftChange={setNoteDraft}
                onCancelNote={handleCancelNote}
                onSaveNote={handleSaveNote}
            />

            {isAddModalOpen && (
                <div className="contacts-modal-overlay">
                    <div className="contacts-modal">
                        <div className="contacts-modal-header">
                            <h3>Thêm liên hệ mới</h3>

                            <button
                                type="button"
                                onClick={() => setIsAddModalOpen(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleAddContact}>
                            <label>Họ và tên</label>
                            <input
                                name="name"
                                type="text"
                                placeholder="Nhập họ và tên"
                                required
                            />

                            <label>Email</label>
                            <input
                                name="email"
                                type="email"
                                placeholder="example@email.com"
                                required
                            />

                            <label>Chức vụ</label>
                            <input
                                name="job"
                                type="text"
                                placeholder="Nhập chức vụ"
                                required
                            />

                            <label>Bộ phận</label>
                            <select name="department" required defaultValue="">
                                <option value="" disabled>Chọn bộ phận</option>
                                <option value="Thiết kế">Thiết kế</option>
                                <option value="Phát triển">Phát triển</option>
                                <option value="Vận hành">Vận hành</option>
                                <option value="Nội dung">Nội dung</option>
                            </select>

                            <label>Địa điểm</label>
                            <input
                                name="location"
                                type="text"
                                placeholder="Nhập địa điểm"
                                required
                            />

                            <div className="contacts-modal-actions">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                >
                                    Hủy
                                </button>

                                <button type="submit">
                                    Thêm liên hệ
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isGroupModalOpen && (
                <div className="contacts-modal-overlay">
                    <div className="contacts-modal">
                        <div className="contacts-modal-header">
                            <h3>Tạo nhóm mới</h3>
                            <button type="button" onClick={() => setIsGroupModalOpen(false)}> × </button>
                        </div>

                        <form onSubmit={handleCreateGroup}>
                            <label>Tên nhóm</label>
                            <input
                                type="text"
                                value={newGroupName}
                                onChange={event => {
                                    setNewGroupName(event.target.value);
                                    setGroupError('');
                                }}
                                placeholder="Nhập tên nhóm..."
                                autoFocus
                            />

                            {groupError && (
                                <p className="contacts-form-error">{groupError}</p>
                            )}
                            <div className="contacts-modal-actions">
                                <button type="button" onClick={() => setIsGroupModalOpen(false)}>
                                    Hủy
                                </button>
                                <button type="submit">
                                    Tạo nhóm
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isManageGroupsOpen && selectedContact && (
                <div className="contacts-modal-overlay">
                    <div className="contacts-modal">
                        <div className="contacts-modal-header">
                            <h3>Quản lý nhóm</h3>
                            <button type="button" onClick={() => setIsManageGroupsOpen(false)}> × </button>
                        </div>

                        <p className="contacts-manage-description"> Chọn nhóm mà {selectedContact.name} muốn tham gia. </p>

                        <div className="contacts-group-checkboxes">
                            {groups.map(group => (
                                <label key={group}>
                                    <input
                                        type="checkbox"
                                        checked={groupDraft.includes(group)}
                                        onChange={event => {
                                            if (event.target.checked) {
                                                setGroupDraft(prev => [
                                                    ...prev,
                                                    group
                                                ]);
                                            } else {
                                                setGroupDraft(prev =>
                                                    prev.filter(item => item !== group)
                                                );
                                            }
                                        }}
                                    />
                                    <span>{group}</span>
                                </label>
                            ))}
                        </div>

                        <div className="contacts-modal-actions">
                            <button type="button" onClick={() => setIsManageGroupsOpen(false)}>
                                Hủy
                            </button>

                            <button type="button" onClick={handleSaveContactGroups}>
                                Lưu thay đổi
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}