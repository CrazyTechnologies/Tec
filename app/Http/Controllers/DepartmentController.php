<?php

namespace App\Http\Controllers;

use App\Models\Department;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DepartmentController extends Controller
{
    public function index()
    {
        $tenant_id = auth()->user()->tenant_id ?? null;
        $departments = Department::where('tenant_id', $tenant_id)
            ->orderBy('id', 'desc')
            ->get();

        return Inertia::render('department/department', [
            'departments' => $departments,
            'tenant_id' => $tenant_id,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'department_code' => 'required|string|max:255|unique:departments,department_code',
            'description' => 'required|string|max:255',
            'is_active' => 'boolean',
        ]);

        $data['tenant_id'] = auth()->user()->tenant_id ?? null;

        Department::create($data);

        return back()->with('success', 'Department created successfully.');
    }

    public function update(Request $request, Department $department)
    {
        $data = $request->validate([
            'department_code' => 'required|string|max:255|unique:departments,department_code,' . $department->id,
            'description' => 'required|string|max:255',
            'is_active' => 'boolean',
        ]);

        $department->update($data);

        return back()->with('success', 'Department updated successfully.');
    }

    public function destroy(Department $department)
    {
        $department->delete();
        return back()->with('success', 'Department deleted successfully.');
    }
}
