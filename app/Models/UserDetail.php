<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserDetail extends Model
{
     protected $fillable = [
        'user_id',
        'tenant_id',
        'employee_code',
        'contact',
        'address',
        'dob',
        'doj',
        'gender',
        'department_id',
        'designation_id',
        'role_id',
        
    ];

      public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function designation()
    {
        return $this->belongsTo(Designation::class);
    }

    public function role()
    {
        return $this->belongsTo(Role::class);
    }
}
