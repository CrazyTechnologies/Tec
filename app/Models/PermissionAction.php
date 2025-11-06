<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PermissionAction extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'is_active',
        'tenant_id',
    ];

    public function navigationActions()
    {
        return $this->hasMany(NavigationAction::class, 'permission_action_id');
    }

    public function navigationAccesses()
    {
        return $this->hasMany(NavigationAccess::class, 'permission_action_id');
    }
}
