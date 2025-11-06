import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MoreHorizontal, Edit2, Trash2, KeyRound, Plus } from 'lucide-react';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { toast, Toaster } from 'react-hot-toast';
import UserModal from './UserModal';
import PasswordModal from './PasswordModal';

const MySwal = withReactContent(Swal);

interface User {
  id: number;
  name: string;
  email: string;
  employee_code: string | null;
  department_name: string | null;
  role_name: string | null;
  designation_name: string | null;
  is_active: boolean;
}

interface UsersPageProps {
  users: {
    current_page: number;
    data: User[];
    last_page: number;
    per_page: number;
    total: number;
  };
  departments: any[];
  roles: any[];
  designations: any[];
}

const breadcrumbs = [{ title: 'Users', href: '/users' }];

export default function UsersPage({ users, departments, roles, designations }: UsersPageProps) {
  const isDarkMode = document.documentElement.classList.contains('dark');
  const initialUsers: User[] = users.data || [];

  const [search, setSearch] = useState('');
  const [filteredUsers, setFilteredUsers] = useState<User[]>(initialUsers);
  const [actionOpenId, setActionOpenId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(users.per_page || 10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordUser, setPasswordUser] = useState<User | null>(null);

  useEffect(() => {
    const filtered = initialUsers.filter(u =>
      [u.name, u.employee_code, u.department_name, u.role_name].join(' ').toLowerCase().includes(search.toLowerCase())
    );
    setFilteredUsers(filtered);
    setCurrentPage(1);
  }, [search, initialUsers]);

  const totalPages = Math.max(Math.ceil(filteredUsers.length / perPage), 1);
  const currentUsers = filteredUsers.slice((currentPage - 1) * perPage, (currentPage - 1) * perPage + perPage);

  const openAddModal = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    
    MySwal.fire({
      title: 'Confirm Edit',
      text: `Edit user "${user.name}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#008080',
      buttonsStyling: false,
      cancelButtonText: 'Cancel',
      background: isDarkMode ? '#1f2937' : '#fff', 
      color: isDarkMode ? '#fff' : '#000',
      customClass: {
        confirmButton: 'px-4 py-2 mr-2 rounded-md bg-[#008080] text-white hover:bg-[#006666] transition cursor-pointer',
        cancelButton: 'px-4 py-2 rounded-md border border-[#008080] text-[#008080] bg-transparent hover:bg-[#008080]/10 transition cursor-pointer',
      },
    }).then(result => {
      if (result.isConfirmed) {
        setEditingUser(user);
        setModalOpen(true);
      }
    });
    setActionOpenId(null);
  };

  const handleDelete = (user: User) => {
    MySwal.fire({
      title: 'Confirm Delete',
      text: `Are you sure you want to delete "${user.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#008080',
      cancelButtonText: 'Cancel',
      buttonsStyling: false,
      background: isDarkMode ? '#1f2937' : '#fff', 
      color: isDarkMode ? '#fff' : '#000',
      customClass: {
        confirmButton: 'px-4 py-2 mr-2 rounded-md bg-[#008080] text-white hover:bg-[#006666] transition cursor-pointer',
        cancelButton: 'px-4 py-2 rounded-md border border-[#008080] text-[#008080] bg-transparent hover:bg-[#008080]/10 transition cursor-pointer',
      },
    }).then(result => {
      if (result.isConfirmed) {
        router.delete(`/users/${user.id}`, {
          onSuccess: () => toast.success('User deleted successfully'),
          onError: () => toast.error('Failed to delete user'),
        });
      }
    });
    setActionOpenId(null);
  };

  const handleChangePassword = (user: User) => {
    MySwal.fire({
      title: 'Change Password',
      text: `Change password for "${user.name}"?`,
      icon: 'question',
      showCancelButton: true,
      buttonsStyling: false,
      confirmButtonColor: '#008080',
      cancelButtonText: 'Cancel',
      background: isDarkMode ? '#1f2937' : '#fff', 
      color: isDarkMode ? '#fff' : '#000',
      customClass: {
        confirmButton: 'px-4 py-2 mr-2 rounded-md bg-[#008080] text-white hover:bg-[#006666] transition cursor-pointer',
        cancelButton: 'px-4 py-2 rounded-md border border-[#008080] text-[#008080] bg-transparent hover:bg-[#008080]/10 transition cursor-pointer',
      },
    }).then(result => {
      if (result.isConfirmed) {
        setPasswordUser(user);
        setPasswordModalOpen(true);
      }
    });
    setActionOpenId(null);
  };


  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Users" />
      <Toaster position="top-right" />

      <div className="p-6 md:p-10 bg-gray-50 dark:bg-gray-900 min-h-screen space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <Input
            placeholder="Search by name, code, department, or role..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full md:w-72 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
          />
          <Button
            onClick={openAddModal}
            className="bg-[#008080] text-white flex items-center gap-2 px-4 py-2 hover:bg-[#006666] cursor-pointer"
          >
            <Plus className="w-5 h-5" /> New User
          </Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg shadow-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <table className="min-w-full text-left text-gray-700 dark:text-gray-200">
            <thead className="bg-gray-100 dark:bg-gray-700 uppercase text-sm font-semibold">
              <tr>
                <th className="px-6 py-3">#</th>
                <th className="px-6 py-3">Employee Code</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Department</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3 text-center">Status</th>
                <th className="px-6 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.length ? currentUsers.map((user, idx) => (
                <tr key={user.id} className={`${idx % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900'} hover:bg-[#d4f4dd] dark:hover:bg-green-50/20 transition`}>
                  <td className="px-6 py-3">{(currentPage - 1) * perPage + idx + 1}</td>
                  <td className="px-6 py-3">{user.employee_code ?? '-'}</td>
                  <td className="px-6 py-3">{user.name ?? '-'}</td>
                  <td className="px-6 py-3">{user.department_name ?? '-'}</td>
                  <td className="px-6 py-3">{user.role_name ?? '-'}</td>
                  <td className="px-6 py-3 text-center">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${user.is_active ? 'text-green-600 bg-green-100/50 dark:bg-green-500/20' : 'text-red-600 bg-red-100/50 dark:bg-red-500/20'}`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-center relative">
                    <div className="inline-block relative">
                      <button onClick={e => { e.stopPropagation(); setActionOpenId(actionOpenId === user.id ? null : user.id); }} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full cursor-pointer">
                        <MoreHorizontal className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                      </button>
                      {actionOpenId === user.id && (
                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 shadow-lg rounded-md z-50">
                          <button onClick={() => openEditModal(user)} className="flex items-center gap-2 px-4 py-2 w-full text-left  dark:hover:text-white hover:text-[#008080] hover:bg-green-100 dark:hover:bg-green-500/20 cursor-pointer">
                            <Edit2 className="w-4 h-4 text-[#008080]" /> Edit
                          </button>
                          <button onClick={() => handleChangePassword(user)} className="flex items-center gap-2 px-4 py-2 w-full text-left mt-1 hover:text-[#008080] hover:bg-green-100 dark:hover:bg-green-500/20 dark:hover:text-white cursor-pointer">
                            <KeyRound className="w-4 h-4 text-[#008080]" /> Change Password
                          </button>
                          <button onClick={() => handleDelete(user)} className="flex items-center gap-2 px-4 py-2 w-full text-left mt-1  dark:hover:text-white hover:text-[#008080] hover:bg-green-100 dark:hover:bg-green-500/20 cursor-pointer">
                            <Trash2 className="w-4 h-4 text-[#008080]" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500 dark:text-gray-300">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4 flex-col md:flex-row gap-4">
          <div className="flex items-center gap-2">
            <span>Show:</span>
            <select value={perPage} onChange={e => setPerPage(Number(e.target.value))} className="border rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer">
              {[5, 10, 15, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
              <option value={filteredUsers.length}>All</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} className="px-3 py-1 rounded bg-[#008080] text-white hover:bg-[#006666] disabled:opacity-50 cursor-pointer">Prev</button>
            <span>Page {currentPage} of {totalPages}</span>
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} className="px-3 py-1 rounded bg-[#008080] text-white hover:bg-[#006666] disabled:opacity-50 cursor-pointer">Next</button>
          </div>
        </div>
      </div>

      <UserModal
        show={modalOpen}
        onClose={() => setModalOpen(false)}
        userData={editingUser ?? undefined}
        departments={departments}
        roles={roles}
        designations={designations}
      />

      <PasswordModal
        user={passwordUser!}
        onClose={() => {
          setPasswordModalOpen(false);
          setPasswordUser(null);
        }}
        show={passwordModalOpen}
      />

    </AppLayout>
  );
}
