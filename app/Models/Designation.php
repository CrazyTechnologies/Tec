<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Designation extends Model
{
    protected $fillable=[
        'code','description','is_active','tenant_id'
    ];

     public function users()
    {
        return $this->hasMany(UserDetail::class);
    }
}
