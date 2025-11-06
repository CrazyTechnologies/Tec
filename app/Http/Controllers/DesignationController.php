<?php

namespace App\Http\Controllers;

use App\Models\Designation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DesignationController extends Controller
{
    // List all designations for current tenant
    public function index()
    {
        $tenant_id = auth()->user()?->tenant_id;

        $designations = Designation::where('tenant_id', $tenant_id)
            ->orderBy('id', 'desc')
            ->get();

        return Inertia::render('designations/designations', [
            'designations' => $designations,
            'tenant_id' => $tenant_id,
        ]);
    }

    // Store new designation
    public function store(Request $request)
    {
        $data = $request->validate([
            'code' => 'required|string|max:150|unique:designations,code',
            'description' => 'required|string|max:255',
            'is_active' => 'boolean',
        ]);

        $data['tenant_id'] = auth()->user()?->tenant_id;

        Designation::create($data);

        return redirect()->route('designations.index')
            ->with('success', 'Designation created successfully.');
    }

    // Update existing designation
    public function update(Request $request, Designation $designation)
    {
        $data = $request->validate([
            'code' => 'required|string|max:150|unique:designations,code,' . $designation->id,
            'description' => 'required|string|max:255',
            'is_active' => 'boolean',
        ]);

        $designation->update($data);

        return redirect()->route('designations.index')
            ->with('success', 'Designation updated successfully.');
    }

    // Delete a designation
    public function destroy(Designation $designation)
    {
        $designation->delete();

        return redirect()->route('designations.index')
            ->with('success', 'Designation deleted successfully.');
    }
}
