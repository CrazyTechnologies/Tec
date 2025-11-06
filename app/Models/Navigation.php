<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Navigation extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'url',
        'icon',
        'parent_id',
        'is_title',
        'is_active',
        'sort_order',
        'tenant_id',
    ];

    // Parent navigation
    public function parent()
    {
        return $this->belongsTo(Navigation::class, 'parent_id');
    }

    // Child navigations
    public function children()
    {
        return $this->hasMany(Navigation::class, 'parent_id');
    }

    // Navigation Actions
    public function actions()
    {
        return $this->hasMany(NavigationAction::class, 'navigation_id');
    }

    // Navigation Accesses
    public function accesses()
    {
        return $this->hasMany(NavigationAccess::class, 'navigation_id');
    }
}
