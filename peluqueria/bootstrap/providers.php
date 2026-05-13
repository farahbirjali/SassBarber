<?php

return [
    App\Providers\AppServiceProvider::class,

    // ── GlamStudio — Original modules ────────────────────────────────────
    Src\ed\Location\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Station\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Employee\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Client\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Service\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Appointment\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\WaitingQueue\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Product\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Sale\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Invoice\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\BusinessHours\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\EmployeeSchedule\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\AppointmentTransfer\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\EmployeeCoverage\Infrastructure\Service\DependencyInversionServices::class,

    // ── GlamStudio — New modules ─────────────────────────────────────────
    Src\ed\Stats\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Payroll\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\EmployeeStatus\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Settings\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Loyalty\Infrastructure\Service\DependencyInversionServices::class,
    Src\ed\Marketing\Infrastructure\Service\DependencyInversionServices::class,
];
