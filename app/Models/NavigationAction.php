<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NavigationAction extends Model
{
    use HasFactory;

    protected $fillable = [
        'navigation_id',
        'permission_action_id',
        'tenant_id',
    ];

    public function navigation()
    {
        return $this->belongsTo(Navigation::class, 'navigation_id');
    }

    public function permissionAction()
    {
        return $this->belongsTo(PermissionAction::class, 'permission_action_id');
    }

    public function tenant()
    {
        return $this->belongsTo(Tenant::class, 'tenant_id');
    }
}
