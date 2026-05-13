# Shear OS — Arquitectura Completa ERP

## Stack tecnológico
- **Backend:** Laravel 13 · PHP 8.3 · PostgreSQL · Laravel Sanctum · WebSockets (Reverb/Pusher)
- **Frontend:** React 19 · Tailwind v4 · Vite 8 · React Router v7 · Zustand · Recharts · FullCalendar v6
- **Infraestructura:** Docker · Redis (colas/cache) · S3 (fotos antes/después)

---

## Arquitectura de carpetas — Domain Driven Design

```
app/
├── Domain/
│   ├── Appointment/
│   │   ├── Entities/           Appointment.php
│   │   ├── ValueObjects/       AppointmentStatus.php · TimeSlot.php · Duration.php
│   │   ├── Repositories/       AppointmentRepositoryInterface.php
│   │   ├── UseCases/           CreateAppointment.php · MoveAppointment.php · CancelAppointment.php
│   │   └── Events/             AppointmentCreated.php · AppointmentStatusChanged.php
│   │
│   ├── Employee/
│   │   ├── Entities/           Employee.php · Schedule.php · Break.php
│   │   ├── ValueObjects/       EmployeeStatus.php · Commission.php · WorkingHours.php
│   │   ├── Repositories/       EmployeeRepositoryInterface.php
│   │   └── UseCases/           CreateEmployee.php · UpdateSchedule.php · CalculateCommissions.php
│   │
│   ├── Seat/
│   │   ├── Entities/           Seat.php
│   │   ├── ValueObjects/       SeatState.php · SeatType.php
│   │   ├── Repositories/       SeatRepositoryInterface.php
│   │   └── UseCases/           ChangeSeatState.php · AssignSeatToEmployee.php
│   │
│   ├── WaitingRoom/
│   │   ├── Entities/           WaitingEntry.php
│   │   ├── ValueObjects/       Priority.php · WaitTime.php
│   │   └── UseCases/           AddToQueue.php · AssignFromQueue.php · RemoveFromQueue.php
│   │
│   ├── Client/
│   │   ├── Entities/           Client.php · ClientNote.php
│   │   ├── ValueObjects/       PhoneNumber.php · ClientHistory.php
│   │   ├── Repositories/       ClientRepositoryInterface.php
│   │   └── UseCases/           CreateClient.php · GetClientHistory.php
│   │
│   ├── Inventory/
│   │   ├── Entities/           Product.php · StockMovement.php
│   │   ├── ValueObjects/       StockLevel.php · SKU.php
│   │   └── UseCases/           AdjustStock.php · CheckLowStock.php
│   │
│   └── Billing/
│       ├── Entities/           Invoice.php · Payment.php
│       ├── ValueObjects/       Money.php · TaxRate.php
│       └── UseCases/           GenerateInvoice.php · ProcessPayment.php
│
├── Infrastructure/
│   ├── Persistence/
│   │   ├── Eloquent/           AppointmentEloquentRepository.php · EmployeeEloquentRepository.php · ...
│   │   └── Models/             Appointment.php · Employee.php · Seat.php · Client.php · ...
│   ├── Broadcasting/           AppointmentBroadcaster.php · WaitingRoomBroadcaster.php
│   └── External/               WhatsAppNotifier.php · AEATConnector.php
│
├── Application/
│   ├── Http/
│   │   ├── Controllers/        AppointmentController.php · EmployeeController.php · ...
│   │   ├── Requests/           CreateAppointmentRequest.php · ...
│   │   └── Resources/          AppointmentResource.php · EmployeeResource.php · ...
│   └── Console/                SendAppointmentReminders.php · GenerateDailyReport.php
│
resources/js/
├── pages/                      DashboardPage · CalendarPage · WaitingRoomPage · SeatsPage · ...
├── components/
│   ├── layout/                 AppLayout · Sidebar · Topbar
│   └── ui/                     Card · Button · Badge · Avatar · Input · StatCard · ProgressBar
├── store/
│   └── useStore.js             Zustand global state
└── lib/
    └── utils.js                cn · formatCurrency · getInitials · STATUS_COLORS · SEAT_STATES
```

---

## Base de datos PostgreSQL

```sql
-- USERS & ROLES
CREATE TABLE users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    email       VARCHAR(200) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    role        ENUM('admin','manager','reception','employee') DEFAULT 'employee',
    salon_id    UUID REFERENCES salons(id),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- SALONS (multi-tenant)
CREATE TABLE salons (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    address     TEXT,
    phone       VARCHAR(30),
    timezone    VARCHAR(50) DEFAULT 'Europe/Madrid',
    plan        ENUM('starter','pro','enterprise') DEFAULT 'pro',
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- EMPLOYEES
CREATE TABLE employees (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
    salon_id    UUID REFERENCES salons(id),
    name        VARCHAR(150) NOT NULL,
    role        VARCHAR(100),
    color       VARCHAR(7) DEFAULT '#6366f1',
    commission  DECIMAL(4,2) DEFAULT 0.30,
    status      ENUM('active','break','off','vacation') DEFAULT 'active',
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- SEATS (puestos físicos)
CREATE TABLE seats (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id    UUID REFERENCES salons(id),
    name        VARCHAR(50) NOT NULL,
    type        ENUM('chair','bed','wash','nail','makeup') DEFAULT 'chair',
    state       ENUM('available','occupied','cleaning','maintenance','disabled') DEFAULT 'available',
    employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
    sort_order  INT DEFAULT 0,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- SERVICES
CREATE TABLE services (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id    UUID REFERENCES salons(id),
    name        VARCHAR(150) NOT NULL,
    category    VARCHAR(80),
    duration    INT NOT NULL,   -- minutes
    price       DECIMAL(8,2) NOT NULL,
    color       VARCHAR(7) DEFAULT '#6366f1',
    active      BOOLEAN DEFAULT TRUE
);

-- CLIENTS
CREATE TABLE clients (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id    UUID REFERENCES salons(id),
    name        VARCHAR(150) NOT NULL,
    phone       VARCHAR(30),
    email       VARCHAR(200),
    notes       TEXT,
    vip         BOOLEAN DEFAULT FALSE,
    allergies   TEXT,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- APPOINTMENTS
CREATE TABLE appointments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id    UUID REFERENCES salons(id),
    client_id   UUID REFERENCES clients(id) ON DELETE SET NULL,
    employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
    seat_id     UUID REFERENCES seats(id) ON DELETE SET NULL,
    service_id  UUID REFERENCES services(id),
    title       VARCHAR(200),
    starts_at   TIMESTAMPTZ NOT NULL,
    ends_at     TIMESTAMPTZ NOT NULL,
    status      ENUM('pending','confirmed','inprogress','completed','cancelled','noshow') DEFAULT 'pending',
    amount      DECIMAL(8,2),
    notes       TEXT,
    walkin      BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- WAITING ROOM
CREATE TABLE waiting_entries (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id    UUID REFERENCES salons(id),
    client_id   UUID REFERENCES clients(id) ON DELETE SET NULL,
    client_name VARCHAR(150),
    service     VARCHAR(150),
    priority    ENUM('high','medium','low') DEFAULT 'medium',
    walkin      BOOLEAN DEFAULT FALSE,
    arrived_at  TIMESTAMPTZ DEFAULT NOW(),
    assigned_at TIMESTAMPTZ,
    seat_id     UUID REFERENCES seats(id) ON DELETE SET NULL
);

-- INVENTORY
CREATE TABLE products (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id    UUID REFERENCES salons(id),
    name        VARCHAR(200) NOT NULL,
    category    VARCHAR(80),
    sku         VARCHAR(50) UNIQUE,
    stock       INT NOT NULL DEFAULT 0,
    min_stock   INT NOT NULL DEFAULT 5,
    unit        VARCHAR(20) DEFAULT 'uds',
    price       DECIMAL(8,2),
    supplier    VARCHAR(150),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- INVOICES
CREATE TABLE invoices (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id    UUID REFERENCES salons(id),
    client_id   UUID REFERENCES clients(id) ON DELETE SET NULL,
    number      VARCHAR(30) UNIQUE NOT NULL,
    amount      DECIMAL(10,2) NOT NULL,
    tax         DECIMAL(4,2) DEFAULT 0.21,
    status      ENUM('draft','sent','paid','cancelled') DEFAULT 'draft',
    issued_at   DATE NOT NULL,
    paid_at     DATE
);

-- Indexes
CREATE INDEX idx_appointments_starts_at ON appointments(starts_at);
CREATE INDEX idx_appointments_salon_date ON appointments(salon_id, starts_at);
CREATE INDEX idx_appointments_employee ON appointments(employee_id);
CREATE INDEX idx_waiting_salon ON waiting_entries(salon_id, arrived_at);
CREATE INDEX idx_products_stock ON products(salon_id, stock);
```

---

## API REST (Laravel Routes)

```php
// routes/api.php

Route::middleware('auth:sanctum')->group(function () {

    // Dashboard
    Route::get('/dashboard/stats',        [DashboardController::class, 'stats']);
    Route::get('/dashboard/today',        [DashboardController::class, 'today']);

    // Appointments
    Route::apiResource('appointments', AppointmentController::class);
    Route::patch('appointments/{id}/status', [AppointmentController::class, 'updateStatus']);
    Route::patch('appointments/{id}/move',   [AppointmentController::class, 'move']);

    // Calendar
    Route::get('/calendar/events', [CalendarController::class, 'events']);

    // Employees
    Route::apiResource('employees', EmployeeController::class);
    Route::patch('employees/{id}/status', [EmployeeController::class, 'updateStatus']);
    Route::get('employees/{id}/schedule', [EmployeeController::class, 'schedule']);

    // Seats
    Route::apiResource('seats', SeatController::class);
    Route::patch('seats/{id}/state', [SeatController::class, 'updateState']);

    // Waiting Room
    Route::get('/waiting',         [WaitingRoomController::class, 'index']);
    Route::post('/waiting',        [WaitingRoomController::class, 'store']);
    Route::post('/waiting/{id}/assign', [WaitingRoomController::class, 'assign']);
    Route::delete('/waiting/{id}', [WaitingRoomController::class, 'destroy']);

    // Clients
    Route::apiResource('clients', ClientController::class);
    Route::get('clients/{id}/history', [ClientController::class, 'history']);

    // Inventory
    Route::apiResource('products', ProductController::class);
    Route::get('/inventory/low-stock', [InventoryController::class, 'lowStock']);
    Route::post('/products/{id}/adjust', [InventoryController::class, 'adjust']);

    // Stats
    Route::get('/stats/revenue',      [StatsController::class, 'revenue']);
    Route::get('/stats/services',     [StatsController::class, 'services']);
    Route::get('/stats/employees',    [StatsController::class, 'employees']);
    Route::get('/stats/peak-hours',   [StatsController::class, 'peakHours']);

    // Billing
    Route::apiResource('invoices', InvoiceController::class);
});
```

---

## WebSockets — Eventos en tiempo real

```php
// Canales broadcasting
broadcast(new AppointmentCreated($appointment))->toOthers();
broadcast(new SeatStateChanged($seat))->toOthers();
broadcast(new WaitingRoomUpdated($entry))->toOthers();

// En el frontend (React)
window.Echo.channel('salon.' + salonId)
    .listen('AppointmentCreated',    (e) => store.addAppointment(e.appointment))
    .listen('SeatStateChanged',      (e) => store.updateSeatState(e.seat.id, e.seat.state))
    .listen('WaitingRoomUpdated',    (e) => store.setWaiting(e.queue));
```

---

## Value Objects DDD

```php
// AppointmentStatus.php
final class AppointmentStatus {
    private const VALID = ['pending','confirmed','inprogress','completed','cancelled','noshow'];
    public function __construct(private readonly string $value) {
        if (!in_array($value, self::VALID))
            throw new \InvalidArgumentException("Invalid status: $value");
    }
    public function value(): string { return $this->value; }
    public function isActive(): bool { return in_array($this->value, ['confirmed','inprogress']); }
}

// TimeSlot.php
final class TimeSlot {
    public function __construct(
        private readonly \DateTimeImmutable $start,
        private readonly \DateTimeImmutable $end
    ) {
        if ($end <= $start) throw new \InvalidArgumentException("End must be after start");
    }
    public function duration(): int { return ($this->end->getTimestamp() - $this->start->getTimestamp()) / 60; }
    public function overlaps(TimeSlot $other): bool {
        return $this->start < $other->end && $this->end > $other->start;
    }
}

// Commission.php
final class Commission {
    public function __construct(private readonly float $rate) {
        if ($rate < 0 || $rate > 1) throw new \InvalidArgumentException("Commission must be 0–1");
    }
    public function calculate(float $amount): float { return round($amount * $this->rate, 2); }
}
```

---

## Roadmap

### Fase 1 — MVP (mes 1–2)
- [x] Frontend React completo con todas las páginas
- [x] Diseño premium dark mode (DM Sans + DM Mono)
- [x] Zustand state management con mock data
- [x] FullCalendar drag & drop
- [x] Sala de espera interactiva
- [x] Gestión de puestos con estados
- [ ] Backend Laravel: migrations + modelos
- [ ] API REST con Sanctum
- [ ] Auth: login/registro multi-rol

### Fase 2 — Operaciones (mes 2–3)
- [ ] WebSockets con Laravel Reverb
- [ ] Sincronización tiempo real (citas, sala espera, puestos)
- [ ] Notificaciones WhatsApp (Twilio/WATI)
- [ ] Recordatorios automáticos de citas
- [ ] Dashboard con datos reales de BD

### Fase 3 — Negocio (mes 3–4)
- [ ] Módulo de facturación completo
- [ ] Integración AEAT / TicketBAI
- [ ] Estadísticas avanzadas con PostgreSQL
- [ ] Gestión de comisiones
- [ ] Control de inventario con alertas

### Fase 4 — Escalabilidad (mes 4–6)
- [ ] Multi-tenant (varios salones)
- [ ] App móvil (React Native / PWA)
- [ ] Agenda online para clientes
- [ ] Integración Mercado Libre / Tienda Nube
- [ ] API pública para integraciones
- [ ] Panel de Analytics BI avanzado
