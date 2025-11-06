// resources/js/types/user.ts
export interface Option {
  id: number;
  description: string;
}

// Unified User type
export interface User {
  id: number;
  employee_code: string;
  name: string;
  email: string;
  contact: string;
  gender: string; // always string for forms
  department?: Option;
  designation?: Option;
  role?: Option;
  is_active: boolean;
  address: string;
  dob: string; // YYYY-MM-DD
  doj: string; // YYYY-MM-DD
}
