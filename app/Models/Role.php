<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    protected $fillable = [
        'description',
        'is_active',
        'tenant_id'
    ];

    public function users()
    {
        return $this->hasMany(UserDetail::class);
    }
}
