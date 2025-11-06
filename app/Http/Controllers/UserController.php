<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\UserDetail;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Exception;
use App\Models\Department;
use App\Models\Role;
use App\Models\Designation;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {

        $tenant_id = auth()->user()->tenant_id ?? null;

        $users = User::with(['userDetail.department', 'userDetail.designation', 'userDetail.role'])
            ->select('id', 'tenant_id', 'name', 'email', 'is_active')
            ->where('tenant_id', $tenant_id)
            ->where('is_superAdmin','!=',1)
            ->orderByDesc('id')
            ->paginate(10)
            ->through(function ($user) {
                return [
                    'id' => $user->id,
                    'tenant_id' => $user->tenant_id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'is_active' => $user->is_active,
                    'employee_code' => $user->userDetail->employee_code ?? null,
                    'contact' => $user->userDetail->contact ?? null,
                    'address' => $user->userDetail->address ?? null,
                    'dob' => $user->userDetail->dob ?? null,
                    'doj' => $user->userDetail->doj ?? null,
                    'gender' => $user->userDetail->gender ?? null,
                    'department_id' => $user->userDetail->department_id ?? null,
                    'department_name' => $user->userDetail->department->description ?? null,
                    'designation_id' => $user->userDetail->designation_id ?? null,
                    'designation_name' => $user->userDetail->designation->description ?? null,
                    'role_id' => $user->userDetail->role_id ?? null,
                    'role_name' => $user->userDetail->role->description ?? null,
                ];
            });

        $departments = Department::where('tenant_id', $tenant_id)->get(['id', 'description']);
        $roles = Role::where('tenant_id', $tenant_id)->get(['id', 'description']);
        $designations = Designation::where('tenant_id', $tenant_id)->get(['id', 'description']);

        return Inertia::render('users/users', [
            'users' => $users,
            'departments' => $departments,
            'roles' => $roles,
            'designations' => $designations,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $tenantId = Auth::user()->tenant_id;

        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email',
                'gender' => 'required|string',
                'contact' => 'required|string|max:15',
                'dob' => 'required|date',
                'doj' => 'required|date',
                'department_id' => 'required|integer|exists:departments,id',
                'designation_id' => 'required|integer|exists:designations,id',
                'role_id' => 'required|integer|exists:roles,id',
                'is_active' => 'required|boolean',
                'address' => 'nullable|string|max:255',
            ]);
        } catch (ValidationException $e) {
            throw ValidationException::withMessages($e->errors());
        }

        DB::beginTransaction();

        try {
            // 1️⃣ Create User
            $user = User::create([
                'name' => $validated['name'],
                'tenant_id' => $tenantId,
                'email' => $validated['email'],
                'is_active' => $validated['is_active'],
                'password' => Hash::make('12345678'),
            ]);

            // 2️⃣ Generate Employee Code
            $tenant = Tenant::where('tenant_id', $tenantId)->firstOrFail();

            $sequence = DB::table('documentcode_sequences')
                ->where('document_code', 'emp')
                ->where('tenant_id', $tenantId)
                ->lockForUpdate()
                ->first();

            if (!$sequence) {
                throw new Exception('Document code sequence not found for tenant.');
            }

            $nextNumber = $sequence->last_number + 1;
            $employeeCode = sprintf('EMP/%s/%07d', strtoupper($tenant->code), $nextNumber);

            // 3️⃣ Create User Detail
            UserDetail::create([
                'user_id' => $user->id,
                'tenant_id' => $tenantId,
                'employee_code' => $employeeCode,
                'contact' => $validated['contact'],
                'address' => $validated['address'] ?? null,
                'dob' => $validated['dob'],
                'doj' => $validated['doj'],
                'gender' => $validated['gender'],
                'department_id' => $validated['department_id'],
                'designation_id' => $validated['designation_id'],
                'role_id' => $validated['role_id'],
            ]);

            // 4️⃣ Update sequence
            DB::table('documentcode_sequences')
                ->where('id', $sequence->id)
                ->update(['last_number' => $nextNumber]);

            DB::commit();
            // return redirect()->route('users.index')->with('success', 'User created successfully.');
            return redirect()->back()->with('success', 'User created successfully.');

        } catch (Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to create user.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'email' => "required|email|unique:users,email,{$user->id}",
                'gender' => 'required|string',
                'contact' => 'required|string|max:15',
                'dob' => 'required|date',
                'doj' => 'required|date',
                'department_id' => 'required|integer|exists:departments,id',
                'designation_id' => 'required|integer|exists:designations,id',
                'role_id' => 'required|integer|exists:roles,id',
                'is_active' => 'required|boolean',
                'address' => 'nullable|string|max:255',
            ]);
        } catch (ValidationException $e) {
            throw ValidationException::withMessages($e->errors());
        }

        DB::beginTransaction();

        try {
            // 1️⃣ Update user
            $user->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'is_active' => $validated['is_active'],
            ]);

            // 2️⃣ Update details (employee_code not editable)
            $detail = UserDetail::where('user_id', $user->id)->firstOrFail();
            $detail->update([
                'contact' => $validated['contact'],
                'address' => $validated['address'] ?? null,
                'dob' => $validated['dob'],
                'doj' => $validated['doj'],
                'gender' => $validated['gender'],
                'department_id' => $validated['department_id'],
                'designation_id' => $validated['designation_id'],
                'role_id' => $validated['role_id'],
            ]);

            DB::commit();
            return redirect()->back()->with('success', 'User updated successfully.');

        } catch (Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to update user.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        DB::beginTransaction();

        try {
            $userDetail = UserDetail::where('user_id', $id)->first();
            if ($userDetail) {
                $userDetail->delete();
            }

            $user = User::findOrFail($id);
            $user->delete();

            DB::commit();
            return redirect()->back()->with('success', 'User deleted successfully.');
        } catch (Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to delete user.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

     public function updatePassword(Request $request, $id)
    {
        $tenantId = Auth::user()->tenant_id;

        $user = User::where('id', $id)
            ->where('tenant_id', $tenantId)
            ->first();

        if (!$user) {
            return response()->json([
                'message' => 'User not found or does not belong to your tenant.'
            ], 404);
        }

        try {
            $validated = $request->validate([
                'password' => 'required|string|min:8|confirmed', // Laravel expects password_confirmation field
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], 422);
        }

        $user->password = Hash::make($validated['password']);
        $user->save();

        return redirect()->back()->with('success', 'Password updated successfully.');
    }
}
