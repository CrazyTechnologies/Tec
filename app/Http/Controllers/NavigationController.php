<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Navigation;
use App\Models\UserDetail;
use App\Models\Role;
use App\Models\NavigationAccess;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class NavigationController extends Controller
{
    // Show role dropdown page
    public function index()
    {
        $tenantId = Auth::user()->tenant_id;

        $roles = Role::where('tenant_id', $tenantId)
                     ->where('is_active', 1)
                     ->get(['id', 'description']); // use description column

        return Inertia::render('navigation/navigation', [
            'roles' => $roles,
        ]);
    }

    // Get navigations with assigned permissions for a role
    public function forRole($roleId)
{
    $tenantId = Auth::user()->tenant_id;

    $navigations = Navigation::with([
        // Eager load children recursively with their actions and accesses
        'children' => function ($query) use ($roleId) {
            $query->with([
                'actions.permissionAction',
                'accesses' => fn($q) => $q->where('role_id', $roleId),
                'children' => function ($query) use ($roleId) {
                    $query->with([
                        'actions.permissionAction',
                        'accesses' => fn($q) => $q->where('role_id', $roleId),
                        // Recursively load further children if needed
                        'children' => function ($query) use ($roleId) {
                            $query->with([
                                'actions.permissionAction',
                                'accesses' => fn($q) => $q->where('role_id', $roleId)
                            ])->where('is_active', 1)
                              ->orderBy('sort_order');
                        }
                    ])->where('is_active', 1)
                      ->orderBy('sort_order');
                }
            ])->where('is_active', 1)
              ->orderBy('sort_order');
        },
        'actions.permissionAction',
        'accesses' => fn($q) => $q->where('role_id', $roleId)
    ])
    ->where('tenant_id', $tenantId)
    ->whereNull('parent_id')
    ->where('is_active', 1)
    ->orderBy('sort_order')
    ->get();

    return response()->json(['data' => $navigations]);
}


    public function saveRoleAccess(Request $request)
{
    $validated = $request->validate([
        'role_id' => 'required|exists:roles,id',
        'navigations' => 'required|array',
        'navigations.*.id' => 'required|integer|exists:navigations,id',
        'navigations.*.permissions' => 'array'
    ]);

    $tenantId = Auth::user()->tenant_id;
    $roleId = $validated['role_id'];

    DB::transaction(function() use ($validated, $roleId, $tenantId) {
        // Delete old accesses for this role and tenant
        NavigationAccess::where('role_id', $roleId)
            ->where('tenant_id', $tenantId)
            ->delete();

        foreach ($validated['navigations'] as $nav) {
            $navId = $nav['id'];
            $permissions = $nav['permissions'] ?? [];

            if (empty($permissions)) {
                // Save one row even if there’s no permission action
                NavigationAccess::create([
                    'role_id' => $roleId,
                    'navigation_id' => $navId,
                    'permission_action_id' => null,
                    'tenant_id' => $tenantId,
                ]);
            } else {
                foreach ($permissions as $permId) {
                    NavigationAccess::create([
                        'role_id' => $roleId,
                        'navigation_id' => $navId,
                        'permission_action_id' => $permId,
                        'tenant_id' => $tenantId,
                    ]);
                }
            }
        }
    });

    return response()->json(['success' => true, 'message' => 'Navigation access saved successfully.']);
}

public function userNavigation()
{
    $user = Auth::user();
    $tenantId = $user->tenant_id;

    // Super admin: return all navigations
    if ($user->is_superAdmin) {
        $navigations = Navigation::with([
            'children.actions.permissionAction',
            'actions.permissionAction',
        ])
        ->where('tenant_id', $tenantId)
        ->where('is_active', 1)
        ->whereNull('parent_id')
        ->orderBy('sort_order')
        ->get();
    } else {
        $roleId = UserDetail::where('user_id', $user->id)->value('role_id');

        if (!$roleId) {
            return response()->json(['data' => []]);
        }

        $navigationIds = NavigationAccess::where('role_id', $roleId)
    ->where('tenant_id', $tenantId)
    ->pluck('navigation_id')
    ->toArray();

$navigations = Navigation::with([
        'children' => function ($q) use ($roleId, $tenantId, $navigationIds) {
            $q->where('is_active', 1)
              ->whereIn('id', $navigationIds) // ✅ restrict children too
              ->where('tenant_id', $tenantId)
              ->orderBy('sort_order')
              ->with([
                  'actions.permissionAction',
                  'accesses' => fn($a) => $a
                      ->where('role_id', $roleId)
                      ->whereIn('navigation_id', $navigationIds),
              ]);
        },
        'actions.permissionAction',
        'accesses' => fn($q) => $q
            ->where('role_id', $roleId)
            ->whereIn('navigation_id', $navigationIds),
    ])
    ->where('tenant_id', $tenantId)
    ->whereIn('id', $navigationIds)
    ->where('is_active', 1)
    ->whereNull('parent_id')
    ->orderBy('sort_order')
    ->get();


    }

    return response()->json(['data' => $navigations]);
}


}
