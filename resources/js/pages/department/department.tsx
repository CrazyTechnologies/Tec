import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { toast, Toaster } from 'react-hot-toast';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { Plus, Edit2, Trash2, MoreHorizontal } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { type BreadcrumbItem } from '@/types';

const MySwal = withReactContent(Swal);

interface Department {
  id: number;
  department_code: string;
  description: string;
  is_active: boolean;
}

interface Props {
  departments: Department[];
  tenant_id: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Departments', href: '/departments' },
];

const swalOptions = (title: string, text: string, icon: 'warning' | 'question') => ({
  title,
  text,
  icon,
  showCancelButton: true,
  buttonsStyling: false,
  confirmButtonColor: '#008080',
  cancelButtonText: 'Cancel',
  background: document.documentElement.classList.contains('dark') ? '#1f2937' : '#ffffff',
  color: document.documentElement.classList.contains('dark') ? '#f9fafb' : '#111827',
  customClass: {
    confirmButton: 'px-4 py-2 mr-2 rounded-md bg-[#008080] text-white hover:bg-[#006666] transition cursor-pointer',
    cancelButton: 'px-4 py-2 rounded-md border border-[#008080] text-[#008080] bg-transparent hover:bg-[#008080]/10 transition cursor-pointer',
  },
});

export default function DepartmentsPage({ departments, tenant_id }: Props) {
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Department | null>(null);
  const [search, setSearch] = useState('');
  const [filtered, setFiltered] = useState<Department[]>(departments);
  const [actionOpenId, setActionOpenId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const form = useForm({ department_code: '', description: '', is_active: true, tenant_id });

  useEffect(() => {
    setFiltered(
      departments.filter(
        d =>
          d.department_code.toLowerCase().includes(search.toLowerCase()) ||
          d.description.toLowerCase().includes(search.toLowerCase())
      )
    );
    setCurrentPage(1);
  }, [search, departments]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const currentDepartments = filtered.slice((currentPage - 1) * perPage, (currentPage - 1) * perPage + perPage);

  const openAddModal = () => {
    form.reset();
    setEditItem(null);
    setShowModal(true);
  };

  const openEditModal = (department: Department) => {
    MySwal.fire(swalOptions('Confirm Edit', `Edit department "${department.department_code}"?`, 'question'))
      .then(result => {
        if (result.isConfirmed) {
          form.setData({
            department_code: department.department_code,
            description: department.description,
            is_active: department.is_active,
            tenant_id,
          });
          setEditItem(department);
          setShowModal(true);
        }
      });
    setActionOpenId(null);
  };

  const handleDelete = (department: Department) => {
    MySwal.fire(swalOptions('Confirm Delete', `Delete "${department.department_code}"?`, 'warning')).then(
      result => {
        if (result.isConfirmed) {
          router.delete(`/departments/${department.id}`, {
            onSuccess: () => toast.success('Department deleted'),
            onError: () => toast.error('Failed to delete'),
          });
        }
      }
    );
    setActionOpenId(null);
  };

  const handleSave = () => {
    if (!form.data.department_code.trim() || !form.data.description.trim())
      return toast.error('Code and Description are required');

    const opts = {
      onSuccess: () => {
        toast.success(editItem ? 'Department updated' : 'Department added');
        setShowModal(false);
        form.reset(); 
      },
      onError: () => toast.error('Operation failed'),
    };

    editItem ? form.put(`/departments/${editItem.id}`, opts) : form.post('/departments', opts);
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Toaster />
      <Head title="Departments" />
      <div className="p-6 md:p-10 bg-gray-50 dark:bg-gray-900 min-h-screen space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <Input
            placeholder="Search by code or description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full md:w-72 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
          />
          <Button
            onClick={openAddModal}
            className="bg-[#008080] text-white flex items-center gap-2 px-4 py-2 hover:bg-[#006666] cursor-pointer"
          >
            <Plus className="w-5 h-5" /> New Department
          </Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg shadow-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <table className="min-w-full text-left text-gray-700 dark:text-gray-200">
            <thead className="bg-gray-100 dark:bg-gray-700 uppercase text-sm font-semibold">
              <tr>
                <th className="px-6 py-3">#</th>
                <th className="px-6 py-3">Code</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3 text-center">Status</th>
                <th className="px-6 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentDepartments.length ? (
                currentDepartments.map((d, i) => (
                  <tr key={d.id} className="hover:bg-[#d4f4dd] dark:hover:bg-green-50/20 transition">
                    <td className="px-6 py-3">{(currentPage - 1) * perPage + i + 1}</td>
                    <td className="px-6 py-3">{d.department_code}</td>
                    <td className="px-6 py-3">{d.description}</td>
                    <td className="px-6 py-3 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          d.is_active
                            ? 'text-green-600 bg-green-100/50 dark:bg-green-500/20'
                            : 'text-red-600 bg-red-100/50 dark:bg-red-500/20'
                        }`}
                      >
                        {d.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-center relative">
                      <div className="inline-block relative">
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            setActionOpenId(actionOpenId === d.id ? null : d.id);
                          }}
                          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full cursor-pointer"
                        >
                          <MoreHorizontal className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                        </button>
                        {actionOpenId === d.id && (
                          <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-gray-700 shadow-lg rounded-md z-50">
                            <button
                              onClick={() => openEditModal(d)}
                              className="flex items-center gap-2 px-4 py-2 w-full text-left rounded cursor-pointer text-gray-800 dark:text-gray-100 hover:text-[#008080] hover:bg-green-100 dark:hover:bg-green-500/20 transition"
                            >
                              <Edit2 className="w-4 h-4 text-[#008080]" /> Edit
                            </button>
                            <button
                              onClick={() => handleDelete(d)}
                              className="flex items-center gap-2 px-4 py-2 w-full text-left mt-1 rounded cursor-pointer text-gray-800 dark:text-gray-100 hover:text-[#008080] hover:bg-green-100 dark:hover:bg-green-500/20 transition"
                            >
                              <Trash2 className="w-4 h-4 text-[#008080]" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-gray-500 dark:text-gray-300">
                    No departments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4 flex-col md:flex-row gap-4">
          <div className="flex items-center gap-2">
            <span>Show:</span>
            <select
              value={perPage}
              onChange={e => setPerPage(Number(e.target.value))}
              className="border rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer"
            >
              {[5, 10, 15, 50, 100].map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
              <option value={filtered.length}>All</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              className="px-3 py-1 rounded bg-[#008080] text-white hover:bg-[#006666] disabled:opacity-50 cursor-pointer"
            >
              Prev
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              className="px-3 py-1 rounded bg-[#008080] text-white hover:bg-[#006666] disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-[#008080]">{editItem ? 'Edit Department' : 'New Department'}</h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <Label htmlFor="department_code">Code</Label>
                  <Input
                    id="department_code"
                    value={form.data.department_code}
                    placeholder='Enter code'
                    className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#008080] focus:border-[#008080] transition"
                    onChange={e => form.setData('department_code', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={form.data.description}
                    placeholder='Enter description'
                    className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#008080] focus:border-[#008080] transition"
                    onChange={e => form.setData('description', e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label>Active</Label>
                  <SwitchPrimitive.Root
                    checked={form.data.is_active}
                    onCheckedChange={val => form.setData('is_active', val)}
                    className={`inline-flex h-6 w-12 rounded-full transition-colors cursor-pointer ${
                      form.data.is_active ? 'bg-[#008080]' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <SwitchPrimitive.Thumb
                      className={`h-5 w-5 bg-white rounded-full shadow transition-transform ${
                        form.data.is_active ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </SwitchPrimitive.Root>
                </div>
              </div>
              <div className="px-6 py-4 border-t flex justify-end gap-3 bg-gray-50 dark:bg-gray-900/30 rounded-b-xl">
                <Button
                  onClick={() =>{form.reset(); setShowModal(false)}}
                  className="border border-[#008080] text-[#008080] bg-transparent hover:bg-[#008080]/10 rounded-md cursor-pointer"
                >
                  Close
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={form.processing}
                  className="bg-[#008080] text-white hover:bg-[#006666] flex items-center gap-2"
                >
                  {form.processing && <Spinner className="w-4 h-4 animate-spin" />}
                  {editItem ? 'Update' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
