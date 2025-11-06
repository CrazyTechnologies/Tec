import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { type BreadcrumbItem } from '@/types';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { toast, Toaster } from 'react-hot-toast';
import { MoreHorizontal, Plus, Edit2, Trash2 } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

const MySwal = withReactContent(Swal);

interface Designation {
  id: number;
  code: string;
  description: string;
  is_active: boolean;
}

interface DesignationPageProps {
  designations: Designation[];
  tenant_id: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Designations', href: '/designations' },
];

const swalOptions = (title: string, text: string, icon: 'warning' | 'question') => ({
  title,
  text,
  icon,
  showCancelButton: true,
  confirmButtonColor: '#008080',
  cancelButtonText: 'Cancel',
  background: document.documentElement.classList.contains('dark') ? '#1f2937' : '#ffffff',
  color: document.documentElement.classList.contains('dark') ? '#f9fafb' : '#111827',
  buttonsStyling: false,
  customClass: {
    popup: 'shadow-lg rounded-md',
    title: 'text-lg font-semibold',
    content: 'text-sm',
    confirmButton:
      'px-4 py-2 mr-2 rounded-md bg-[#008080] text-white hover:bg-[#006666] transition cursor-pointer',
    cancelButton:
      'px-4 py-2 rounded-md border border-[#008080] text-[#008080] bg-transparent hover:bg-[#008080]/10 transition cursor-pointer',
  },
});

export default function DesignationPage({ designations, tenant_id }: DesignationPageProps) {
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Designation | null>(null);
  const [search, setSearch] = useState('');
  const [filteredItems, setFilteredItems] = useState<Designation[]>(designations);
  const [actionOpenId, setActionOpenId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const form = useForm({ code: '', description: '', is_active: true, tenant_id });

  useEffect(() => {
    const filtered = designations.filter(
      d =>
        d.code.toLowerCase().includes(search.toLowerCase()) ||
        d.description.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredItems(filtered);
    setCurrentPage(1);
  }, [search, designations]);

  const totalPages = Math.ceil(filteredItems.length / perPage);
  const currentItems = filteredItems.slice((currentPage - 1) * perPage, (currentPage - 1) * perPage + perPage);

  const openAddModal = () => {
    form.reset();
    setEditItem(null);
    setShowModal(true);
  };

  const openEditModal = (item: Designation) => {
    MySwal.fire(swalOptions('Confirm Edit', `Edit designation "${item.code}"?`, 'question')).then(result => {
      if (result.isConfirmed) {
        form.setData({ code: item.code, description: item.description, is_active: item.is_active, tenant_id });
        setEditItem(item);
        setShowModal(true);
      }
    });
    setActionOpenId(null);
  };

  const handleDelete = (item: Designation) => {
    MySwal.fire(swalOptions('Confirm Delete', `Delete "${item.code}"?`, 'warning')).then(result => {
      if (result.isConfirmed) {
        router.delete(`/designations/${item.id}`, {
          onSuccess: () => toast.success('Designation deleted'),
          onError: () => toast.error('Failed to delete'),
        });
      }
    });
    setActionOpenId(null);
  };

  const handleSave = () => {
    if (!form.data.code.trim() || !form.data.description.trim())
      return toast.error('Code and Description are required');
    const options = {
      onSuccess: () => {
        toast.success(editItem ? 'Designation updated' : 'Designation added');
        setShowModal(false);
        form.reset(); 
      },
      onError: () => toast.error('Operation failed'),
    };
    editItem ? form.put(`/designations/${editItem.id}`, options) : form.post('/designations', options);
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Toaster position="top-right" />
      <Head title="Designations" />
      <div className="p-6 md:p-10 bg-gray-50 dark:bg-gray-900 min-h-screen space-y-6">

        {/* Top Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <Input
            placeholder="Search by code or description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full md:w-64 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
          />
          <Button
            onClick={openAddModal}
            className="bg-[#008080] text-white flex items-center gap-2 px-4 py-2 hover:bg-[#006666] cursor-pointer"
          >
            <Plus className="w-5 h-5" /> New Designation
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
              {currentItems.length ? currentItems.map((item, idx) => (
                <tr key={item.id} className={`${idx % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900'} hover:bg-[#d4f4dd] dark:hover:bg-green-50/20 transition`}>
                  <td className="px-6 py-3">{(currentPage-1)*perPage + idx + 1}</td>
                  <td className="px-6 py-3">{item.code}</td>
                  <td className="px-6 py-3">{item.description}</td>
                  <td className="px-6 py-3 text-center">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${item.is_active ? 'text-green-600 bg-green-100/50 dark:bg-green-500/20' : 'text-red-600 bg-red-100/50 dark:bg-red-500/20'}`}>
                      {item.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-center relative">
                    <div className="inline-block relative">
                      <button
                        onClick={e => { e.stopPropagation(); setActionOpenId(actionOpenId === item.id ? null : item.id); }}
                        className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full cursor-pointer"
                      >
                        <MoreHorizontal className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                      </button>

                      {actionOpenId === item.id && (
                        <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-gray-700 shadow-lg rounded-md z-50">
                          <button
                            onClick={() => openEditModal(item)}
                            className="flex items-center gap-2 px-4 py-2 w-full text-left rounded cursor-pointer text-gray-800 dark:text-gray-100 hover:text-[#008080] hover:bg-green-100 dark:hover:bg-green-500/20 transition"
                          >
                            <Edit2 className="w-4 h-4 text-[#008080]" /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item)}
                            className="flex items-center gap-2 px-4 py-2 w-full text-left mt-1 rounded cursor-pointer text-gray-800 dark:text-gray-100 hover:text-[#008080] hover:bg-green-100 dark:hover:bg-green-500/20 transition"
                          >
                            <Trash2 className="w-4 h-4 text-[#008080]" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-500 dark:text-gray-300">No designations found.</td></tr>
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
              {[5,10,15,50,100].map(n => <option key={n} value={n}>{n}</option>)}
              <option value={filteredItems.length}>All</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage===1}
              onClick={() => setCurrentPage(p=>Math.max(p-1,1))}
              className="px-3 py-1 rounded bg-[#008080] text-white hover:bg-[#006666] disabled:opacity-50 cursor-pointer"
            >Prev</button>
            <span>Page {currentPage} of {totalPages}</span>
            <button
              disabled={currentPage===totalPages}
              onClick={() => setCurrentPage(p=>Math.min(p+1,totalPages))}
              className="px-3 py-1 rounded bg-[#008080] text-white hover:bg-[#006666] disabled:opacity-50 cursor-pointer"
            >Next</button>
          </div>
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm animate-fadeIn">
            <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md transform -translate-y-6 transition-all duration-300 border border-gray-200 dark:border-gray-700">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-[#008080] flex items-center justify-between">
                  {editItem ? 'Edit Designation' : 'New Designation'}
                </h2>
              </div>
              <div className="p-6 space-y-5">
                <div className="grid gap-1">
                  <Label htmlFor="code" className="text-sm font-medium text-gray-700 dark:text-gray-200">Code</Label>
                  <Input
                    id="code"
                    value={form.data.code}
                    onChange={e => form.setData('code', e.target.value)}
                    placeholder="Enter code"
                    className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#008080] focus:border-[#008080] transition"
                  />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="description" className="text-sm font-medium text-gray-700 dark:text-gray-200">Description</Label>
                  <Input
                    id="description"
                    value={form.data.description}
                    onChange={e => form.setData('description', e.target.value)}
                    placeholder="Enter description"
                    className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#008080] focus:border-[#008080] transition"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="is_active" className="text-sm font-medium text-gray-700 dark:text-gray-200">Active</Label>
                  <div className="flex items-center">
                    <SwitchPrimitive.Root
                      id="is_active"
                      checked={form.data.is_active}
                      onCheckedChange={val => form.setData('is_active', val)}
                      className={`relative inline-flex h-6 w-12 rounded-full transition-colors focus:outline-none ${form.data.is_active ? 'bg-[#008080]' : 'bg-gray-300 dark:bg-gray-600'} cursor-pointer`}
                    >
                      <SwitchPrimitive.Thumb className={`block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${form.data.is_active ? 'translate-x-6' : 'translate-x-0'}`} />
                    </SwitchPrimitive.Root>
                    <span className={`ml-3 text-sm font-medium ${form.data.is_active ? 'text-[#008080]' : 'text-gray-500 dark:text-gray-400'}`}>
                      {form.data.is_active ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 rounded-b-xl flex justify-end gap-3">
                <Button
                  onClick={() =>{form.reset(); setShowModal(false)}}
                  className="flex items-center gap-2 px-4 py-2 rounded-md border border-[#008080] text-[#008080] bg-transparent hover:bg-[#008080]/10 transition cursor-pointer"
                >Close</Button>
                <Button
                  onClick={handleSave}
                  disabled={form.processing}
                  className="bg-[#008080] text-white flex items-center gap-2 hover:bg-[#006666] cursor-pointer"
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
