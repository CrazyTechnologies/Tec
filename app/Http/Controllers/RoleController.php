<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use App\Models\Role;


class RoleController extends Controller
{
    public function index(){
        $tenantID= Auth::user()->tenant_id;
        $roles = Role::where('tenant_id',$tenantID)
                ->where('is_superAdmin','!=',1)
                ->where('is_active',1)
                ->orderBy('id', 'desc')
                ->get();
                
        return Inertia::render('roles/role', [
            'tenant_id'=>$tenantID,
            'roles' => $roles
        ]) ;
    }

    public function store(Request $request){
        $validated= $request->validate([
            'description' => 'required|max:200',
            'is_active' => 'required|boolean',
        ]);

        $validated['tenant_id'] =Auth::user()->tenant_id;
        Role::create($validated);
        return redirect()->route('roles.index');
    }

    public function update(Request $request, $id){
        $validated= $request->validate([
            'description' => 'required|max:200',
            'is_active' => 'required|boolean',
        ]);

        $role = Role::where('tenant_id', Auth::user()->tenant_id)->findOrFail($id);
        $role->update($validated);
        return redirect()->route('roles.index');
    }

    public function destroy($id)
    {
        $role = Role::findOrFail($id);
        $role->delete();

        return redirect()->route('roles.index')->with('success', 'Role deleted successfully.');
    }


}
