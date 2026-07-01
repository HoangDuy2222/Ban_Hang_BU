'use client';

import React, { useEffect, useState } from 'react';
import { Table, Button, Input, Tag, Popconfirm, Tooltip, Switch, App } from 'antd';
import { Search, Plus, Trash2, PowerOff, Power, Edit } from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import { adminUserService, UserManagementDto } from '@/services/user-service';
import UserModal from '@/components/admin/users/user-modal';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth-service';
import '@/index.css';
export default function AdminUsersPage() {
  const router = useRouter();
  const { message } = App.useApp();
  const [users, setUsers] = useState<UserManagementDto[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserManagementDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserManagementDto | null>(null);

  const t = APP_TEXT.ADMIN_USERS;

  useEffect(() => {
    // Access control
    const user = authService.getUser();
    if (!user || user.role !== 'admin') {
      router.replace('/admin'); // or /login
      return;
    }
    fetchUsers();
  }, [router]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminUserService.getAllUsers();
      setUsers(data);
      setFilteredUsers(data);
    } catch (error) {
      message.error(t.FETCH_ERROR);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    if (!value.trim()) {
      setFilteredUsers(users);
      return;
    }
    const lowerValue = value.toLowerCase();
    const filtered = users.filter(user =>
      (user.fullName && user.fullName.toLowerCase().includes(lowerValue)) ||
      (user.email && user.email.toLowerCase().includes(lowerValue)) ||
      (user.phone && user.phone.includes(lowerValue))
    );
    setFilteredUsers(filtered);
  };

  const handleDelete = async (id: number) => {
    try {
      await adminUserService.deleteUser(id);
      message.success(t.DELETE_SUCCESS);
      fetchUsers();
    } catch (error: unknown) {
      const err = error as Error;
      message.error(err.message || t.DELETE_ERROR);
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      await adminUserService.updateUserStatus(id, !currentStatus);
      message.success(t.UPDATE_STATUS_SUCCESS);
      fetchUsers();
    } catch (error: unknown) {
      const err = error as Error;
      message.error(err.message || t.UPDATE_STATUS_ERROR);
    }
  };

  const columns = [
    {
      title: t.TABLE_NAME,
      dataIndex: 'fullName',
      key: 'fullName',
      render: (text: string, record: UserManagementDto) => (
        <div>
          <div className="font-bold text-on-surface">{text || 'N/A'}</div>
          <div className="text-xs text-on-surface-variant">{record.email}</div>
        </div>
      ),
    },
    {
      title: t.TABLE_CONTACT,
      dataIndex: 'phone',
      key: 'phone',
      render: (text: string) => (
        <span className="text-on-surface">{text || '---'}</span>
      )
    },
    {
      title: t.TABLE_ROLE,
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => {
        let color = 'cyan';
        let label = t.ROLE_USER;
        if (role === 'admin') {
          color = 'magenta';
          label = t.ROLE_ADMIN;
        } else if (role === 'staff') {
          color = 'geekblue';
          label = t.ROLE_STAFF;
        }
        return <Tag color={color} className="font-semibold">{label}</Tag>;
      }
    },
    {
      title: t.TABLE_STATUS,
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'cyan' : 'magenta'} className=" font-semibold rounded-full px-3">
          {isActive ? t.STATUS_ACTIVE : t.STATUS_INACTIVE}
        </Tag>
      )
    },
    {
      title: t.TABLE_ACTIONS,
      key: 'actions',
      render: (_: unknown, record: UserManagementDto) => {
        const isAdmin = record.role === 'admin';
        return (
          <div className="flex items-center gap-2">
            {!isAdmin && (
              <Tooltip title={t.BTN_EDIT_INFO}>
                <Button
                  icon={<Edit className="w-4 h-4" />}
                  onClick={() => {
                    setEditingUser(record);
                    setIsModalOpen(true);
                  }}
                  className="flex items-center justify-center rounded-lg shadow-sm border-outline-variant"
                />
              </Tooltip>
            )}

            {!isAdmin && (
              <Popconfirm
                title={record.isActive ? t.DISABLE_CONFIRM_TITLE : t.ENABLE_CONFIRM_TITLE}
                description={record.isActive ? t.DISABLE_CONFIRM_CONTENT : t.ENABLE_CONFIRM_CONTENT}
                onConfirm={() => handleToggleStatus(record.id, record.isActive)}
                okText={t.BTN_AGREE}
                cancelText={APP_TEXT.ADMIN_PRODUCT.BTN_CANCEL}
                okButtonProps={{ danger: record.isActive }}
              >
                <Tooltip title={record.isActive ? t.BTN_DISABLE : t.BTN_ENABLE}>
                  <Button
                    type={record.isActive ? "default" : "primary"}
                    danger={record.isActive}
                    icon={record.isActive ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                    className="flex items-center justify-center rounded-lg shadow-sm border-outline-variant"
                  />
                </Tooltip>
              </Popconfirm>
            )}

            {!isAdmin && (
              <Popconfirm
                title={t.DELETE_CONFIRM_TITLE}
                description={t.DELETE_CONFIRM_CONTENT}
                onConfirm={() => handleDelete(record.id)}
                okText={t.BTN_DELETE}
                cancelText={APP_TEXT.ADMIN_PRODUCT.BTN_CANCEL}
                okButtonProps={{ danger: true }}
              >
                <Tooltip title={t.BTN_DELETE}>
                  <Button
                    danger
                    icon={<Trash2 className="w-4 h-4" />}
                    className="flex items-center justify-center rounded-lg shadow-sm border-outline-variant hover:bg-error-container hover:border-error"
                  />
                </Tooltip>
              </Popconfirm>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-[1600px] mx-auto w-full">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-outline-variant">
        <div>
          <h1 className="text-2xl font-extrabold text-on-surface tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary-container">
            {t.PAGE_TITLE}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1 font-medium">
            {t.PAGE_SUBTITLE}
          </p>
        </div>
        <Button
          type="primary"
          icon={<Plus className="w-5 h-5" />}
          onClick={() => {
            setEditingUser(null);
            setIsModalOpen(true);
          }}
          className="h-11 px-6 rounded-xl font-bold tracking-wide shadow-md hover:shadow-lg transition-all"
        >
          {t.BTN_ADD}
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-outline-variant shadow-sm">
          <div className="text-on-surface-variant text-sm font-semibold mb-1">{t.TOTAL_ACCOUNTS}</div>
          <div className="text-2xl font-black text-primary">{users.length}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-outline-variant shadow-sm">
          <div className="text-on-surface-variant text-sm font-semibold mb-1">{t.TOTAL_ADMINS}</div>
          <div className="text-2xl font-black text-on-surface">
            {users.filter(u => u.role === 'admin').length}
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-outline-variant shadow-sm">
          <div className="text-on-surface-variant text-sm font-semibold mb-1">{t.TOTAL_STAFFS}</div>
          <div className="text-2xl font-black text-on-surface">
            {users.filter(u => u.role === 'staff').length}
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-outline-variant shadow-sm">
          <div className="text-on-surface-variant text-sm font-semibold mb-1">{t.TOTAL_USERS}</div>
          <div className="text-2xl font-black text-on-surface">
            {users.filter(u => u.role === 'customer' || u.role === 'user').length}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-outline-variant overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-surface-container-lowest">
          <div className="w-full sm:w-80">
            <Input
              placeholder={t.SEARCH_PLACEHOLDER}
              prefix={<Search className="w-4 h-4 text-on-surface-variant mr-2" />}
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              allowClear
              className="h-10 rounded-xl hover:border-primary focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto bg-surface-container-lowest p-2">
          <Table
            columns={columns}
            dataSource={filteredUsers}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total, range) => `${t.SHOWING} ${range[0]}-${range[1]} / ${total}`,
              className: "px-4"
            }}
            className="custom-table"
            locale={{ emptyText: t.NO_ACCOUNTS }}
            scroll={{ x: 800 }}
          />
        </div>
      </div>

      <UserModal
        open={isModalOpen}
        editingUser={editingUser}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingUser(null);
        }}
        onSuccess={() => {
          setIsModalOpen(false);
          setEditingUser(null);
          fetchUsers();
        }}
      />
    </div>
  );
}
