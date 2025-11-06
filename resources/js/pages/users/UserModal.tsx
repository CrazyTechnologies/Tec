import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { Spinner } from '@/components/ui/spinner';
import { useForm } from '@inertiajs/react';
import { toast } from 'react-hot-toast';
import { useEffect } from 'react';
import Select, { SingleValue, StylesConfig } from 'react-select';

interface Option {
  id: number;
  description: string;
}

interface SelectOption {
  value: number;
  label: string;
}

interface UserModalProps {
  show: boolean;
  onClose: () => void;
  userData?: any;
  departments?: Option[];
  roles?: Option[];
  designations?: Option[];
}

interface UserFormData {
  name: string;
  email: string;
  contact: string;
  gender: string;
  dob: string;
  doj: string;
  department_id: number | null;
  role_id: number | null;
  designation_id: number | null;
  address: string;
  is_active: boolean;
}

export default function UserModal({
  show,
  onClose,
  userData,
  departments = [],
  roles = [],
  designations = [],
}: UserModalProps) {
  const form = useForm<UserFormData>({
    name: '',
    email: '',
    contact: '',
    gender: 'male',
    dob: '',
    doj: '',
    department_id: null,
    role_id: null,
    designation_id: null,
    address: '',
    is_active: true,
  });
  

  const fieldLabels: Record<keyof UserFormData, string> = {
    name: 'Name',
    email: 'Email',
    contact: 'Contact Number',
    gender: 'Gender',
    dob: 'Date of Birth',
    doj: 'Date of Join',
    department_id: 'Department',
    role_id: 'Role',
    designation_id: 'Designation',
    address: 'Address',
    is_active: 'Active Status',
  };


  const mapOptions = (options: Option[]): SelectOption[] =>
    options.map(o => ({ value: o.id, label: o.description }));

  useEffect(() => {
    if (userData) {
      const formatDate = (dateString: string | null) => {
        if (!dateString) return '';
        const d = new Date(dateString);
        if (isNaN(d.getTime())) return '';
        return d.toISOString().split('T')[0]; 
      };

      form.setData({
        name: userData.name || '',
        email: userData.email || '',
        contact: userData.contact || '',
        gender: userData.gender || 'male',
        dob: formatDate(userData.dob),
        doj: formatDate(userData.doj),
        department_id: userData.department_id ?? null,
        role_id: userData.role_id ?? null,
        designation_id: userData.designation_id ?? null,
        address: userData.address || '',
        is_active: userData.is_active ?? true,
      });
    } else {
      form.reset();
    }
  }, [userData]);

  useEffect(() => {
    if (!show) {
      form.reset(); 
    }
  }, [show]);

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone: string) => {
    return /^(\+?\d{7,15})$/.test(phone);
  };

  const handleSave = () => {
    const requiredFields: (keyof UserFormData)[] = [
      'name', 'email', 'contact', 'gender', 'dob', 'doj',
      'department_id', 'role_id', 'designation_id', 'address'
    ];

    for (let field of requiredFields) {
      if (!form.data[field] || (typeof form.data[field] === 'string' && !form.data[field].toString().trim())) {
        return toast.error(`${fieldLabels[field]} is required`);
      }
    }

    if (!validateEmail(form.data.email)) return toast.error('Invalid email format');
    if (!validatePhone(form.data.contact)) return toast.error('Invalid phone number');

    const options = {
      onSuccess: () => {
        toast.success(userData ? 'User updated' : 'User created');
        form.reset(); 
        onClose();
      },
      onError: () => toast.error('Operation failed'),
    };

    userData ? form.put(`/users/${userData.id}`, options) : form.post('/users', options);
  };

  if (!show) return null;

  const isDarkMode = document.documentElement.classList.contains('dark');

  const selectStyles: StylesConfig<SelectOption, false> = {
    control: (provided) => ({
      ...provided,
      backgroundColor: isDarkMode ? '#374151' : '#fff',
      color: isDarkMode ? '#fff' : '#000',
      borderColor: isDarkMode ? '#4b5563' : '#d1d5db',
      minHeight: '38px',
    }),
    singleValue: (provided) => ({
      ...provided,
      color: isDarkMode ? '#fff' : '#000',
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: isDarkMode ? '#374151' : '#fff',
      color: isDarkMode ? '#fff' : '#000',
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused
        ? isDarkMode
          ? '#4b5563'
          : '#d1f5dd'
        : 'transparent',
      color: isDarkMode ? '#fff' : '#000',
      cursor: 'pointer',
    }),
    placeholder: (provided) => ({
      ...provided,
      color: isDarkMode ? '#9ca3af' : '#6b7280',
    }),
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm animate-fadeIn">
      <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl transform -translate-y-6 transition-all duration-300 border border-gray-200 dark:border-gray-700">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-[#008080]">{userData ? 'Edit User' : 'New User'}</h2>
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Name */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={form.data.name}
              placeholder='Name'
              onChange={e => form.setData('name', e.target.value)}
              className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.data.email}
              onChange={e => form.setData('email', e.target.value)}
              placeholder='Email'
              className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
            />
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="contact">Contact Number</Label>
            <Input
              id="contact"
              value={form.data.contact}
              placeholder='contact Number'
              onChange={e => {
                const val = e.target.value;
                if (/^\+?\d*$/.test(val)) form.setData('contact', val);
              }}
              className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
            />
          </div>

          {/* Gender */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="gender">Gender</Label>
            <select
              id="gender"
              value={form.data.gender}
              onChange={e => form.setData('gender', e.target.value)}
              className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded px-2 py-1"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

         {/* DOB */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="dob">Date of Birth</Label>
            <Input
              id="dob"
              type="date"
              value={form.data.dob}
              onChange={e => form.setData('dob', e.target.value)}
              className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 pr-3 text-sm appearance-none relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:top-1/2 [&::-webkit-calendar-picker-indicator]:-translate-y-1/2 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
            />
          </div>

          {/* DOJ */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="doj">Date of Join</Label>
            <Input
              id="doj"
              type="date"
              value={form.data.doj}
              onChange={e => form.setData('doj', e.target.value)}
              className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 pr-3 text-sm appearance-none relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:top-1/2 [&::-webkit-calendar-picker-indicator]:-translate-y-1/2 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
            />
          </div>

          {/* Department */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="department">Department</Label>
            <Select
              options={mapOptions(departments)}
              value={mapOptions(departments).find(opt => opt.value === form.data.department_id) || null}
              onChange={(option: SingleValue<SelectOption>) => form.setData('department_id', option?.value ?? null)}
              placeholder="Select Department"
              isSearchable
              styles={selectStyles}
            />
          </div>

          {/* Role */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="role">Role</Label>
            <Select
              options={mapOptions(roles)}
              value={mapOptions(roles).find(opt => opt.value === form.data.role_id) || null}
              onChange={(option: SingleValue<SelectOption>) => form.setData('role_id', option?.value ?? null)}
              placeholder="Select Role"
              isSearchable
              styles={selectStyles}
            />
          </div>

          {/* Designation */}
          <div className="flex flex-col gap-3">
            <Label htmlFor="designation">Designation</Label>
            <Select
              options={mapOptions(designations)}
              value={mapOptions(designations).find(opt => opt.value === form.data.designation_id) || null}
              onChange={(option: SingleValue<SelectOption>) => form.setData('designation_id', option?.value ?? null)}
              placeholder="Select Designation"
              isSearchable
              styles={selectStyles}
            />
          </div>

          {/* Address */}
          <div className="flex flex-col gap-3 md:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={form.data.address}
              onChange={e => form.setData('address', e.target.value)}
              className="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
            />
          </div>

          {/* Active Status */}
          <div className="flex flex-col gap-3 md:col-span-1">
            <Label>Active Status</Label>
            <div className="flex items-center gap-3 mt-1 ml-1">
              <SwitchPrimitive.Root
                checked={form.data.is_active}
                onCheckedChange={val => form.setData('is_active', val)}
                className={`w-12 h-6 rounded-full relative transition-colors ${form.data.is_active ? 'bg-[#008080]' : 'bg-gray-300 dark:bg-gray-600'}`}
              >
                <SwitchPrimitive.Thumb
                  className={`block w-5 h-5 bg-white rounded-full shadow transform transition-transform ${form.data.is_active ? 'translate-x-6' : 'translate-x-0'}`}
                />
              </SwitchPrimitive.Root>
              <span className={`${form.data.is_active ? 'text-[#008080]' : 'text-gray-500 dark:text-gray-400'}`}>
                {form.data.is_active ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 rounded-b-xl flex justify-end gap-3">
          <Button
            onClick={onClose}
            className="border border-[#008080] text-[#008080] bg-transparent hover:bg-[#008080]/10 dark:hover:bg-[#008080]/20 cursor-pointer"
          >
            Close
          </Button>
          <Button
            onClick={handleSave}
            disabled={form.processing}
            className="bg-[#008080] text-white hover:bg-[#006666] flex items-center gap-2 cursor-pointer"
          >
            {form.processing && <Spinner className="w-4 h-4 animate-spin" />}
            {userData ? 'Update' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  );
}
