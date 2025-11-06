import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface User { id: number; name: string; }

interface Props {
  user: User;
  onClose: () => void;
  show: boolean;
}

export default function PasswordModal({ user, onClose, show }: Props) {
  const passwordForm = useForm({ password: '', password_confirmation: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!show) passwordForm.reset();
  }, [show]);

  const passwordValid = passwordForm.data.password.length >= 8;
  const confirmValid =
    passwordForm.data.password_confirmation.length > 0 &&
    passwordForm.data.password === passwordForm.data.password_confirmation;

  const canSave = passwordValid && confirmValid;

  const handlePasswordChange = () => {
    if (!canSave) return;

    passwordForm.post(`/users/${user.id}/password`, {
      onSuccess: () => {
        toast.success('Password updated successfully');
        passwordForm.reset();
        onClose();
      },
      onError: () => {
        toast.error('Password update failed');
        passwordForm.reset();
      },
    });
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="px-6 py-4 border-b dark:border-gray-600">
          <h2 className="text-xl font-semibold text-[#008080] dark:text-[#00b3b3]">
            Change Password
          </h2>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* New Password */}
          <div className="flex flex-col gap-1 relative">
            <Label className="text-gray-700 dark:text-gray-200">New Password</Label>
            <Input
              type={showPassword ? 'text' : 'password'}
              value={passwordForm.data.password}
              onChange={e => passwordForm.setData('password', e.target.value)}
              placeholder="Enter new password"
              className="border dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
              style={{
                position: 'absolute',
                right: '0.5rem',
                top: '69%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                color: '#6b7280',
              }}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1 relative">
            <Label className="text-gray-700 dark:text-gray-200">Confirm Password</Label>
            <Input
              type={showConfirm ? 'text' : 'password'}
              value={passwordForm.data.password_confirmation}
              onChange={e => passwordForm.setData('password_confirmation', e.target.value)}
              placeholder="Confirm new password"
              className="border dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              tabIndex={-1}
              style={{
                position: 'absolute',
                right: '0.5rem',
                top: '69%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                color: '#6b7280',
              }}
            >
              {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {/* Validation Messages */}
          <div className="mt-2 space-y-1">
            <p className={`flex items-center text-sm ${passwordValid ? 'text-green-600' : 'text-red-600'}`}>
              {passwordValid ? <CheckCircle className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
              - Must contain 8 characters
            </p>
            <p className={`flex items-center text-sm ${confirmValid ? 'text-green-600' : 'text-red-600'}`}>
              {confirmValid ? <CheckCircle className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
              - Should match confirm password
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t dark:border-gray-600 flex justify-end gap-3 bg-gray-50 dark:bg-gray-900/30 rounded-b-xl">
          <Button
            onClick={() => { onClose(); passwordForm.reset(); }}
            className="border border-[#008080] text-[#008080] bg-transparent hover:bg-[#f0fdfa] dark:hover:bg-gray-700 cursor-pointer"
          >
            Close
          </Button>
          <Button
            onClick={handlePasswordChange}
            disabled={!canSave || passwordForm.processing}
            className={`flex items-center gap-2 text-white cursor-pointer ${
              canSave ? 'bg-[#008080] hover:bg-[#006666]' : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            {passwordForm.processing && <Spinner className="w-4 h-4 animate-spin" />}
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
