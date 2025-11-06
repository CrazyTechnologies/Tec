<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    protected $fillable = ['department_code', 'description', 'is_active', 'tenant_id'];

     public function users()
    {
        return $this->hasMany(UserDetail::class);
    }
}
