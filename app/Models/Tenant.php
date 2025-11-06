<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tenant extends Model
{
    protected $primaryKey = 'tenant_id'; // <- your actual PK column
    // optional if not auto-increment
    public $incrementing = true; 
    protected $fillable = [
       'tenant_id',
       'tenant_name',
       'is_active',
    ];
}
