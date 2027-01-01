CREATE TABLE IF NOT EXISTS public.requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    phone VARCHAR(15) NOT NULL,

    service_type VARCHAR(50) NOT NULL
    CHECK (service_type IN (
        'Cleaning',
        'AC Repair',
        'Plumbing',
        'Electrician',
        'Painting',
        'Carpentry',
        'Appliance Repair',
        'Pest Control'
    )),

    city_area VARCHAR(150) NOT NULL,

    preferred_date DATE NOT NULL,

    language VARCHAR(10) NOT NULL
    CHECK (language IN ('English', 'Hindi')),

    notes TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'new'
    CHECK (status IN (
        'new',
        'contacted',
        'matched',
        'closed'
    )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    phone VARCHAR(15) NOT NULL UNIQUE,

    service_type VARCHAR(50) NOT NULL
    CHECK (service_type IN (
        'Cleaning',
        'AC Repair',
        'Plumbing',
        'Electrician',
        'Painting',
        'Carpentry',
        'Appliance Repair',
        'Pest Control'
    )),

    city_area VARCHAR(150) NOT NULL,

    language VARCHAR(10) NOT NULL
    CHECK (language IN ('English', 'Hindi')),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.staff (
    id UUID PRIMARY KEY
    REFERENCES auth.users(id)
    ON DELETE RESTRICT,

    name VARCHAR(100) NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    request_id UUID NOT NULL
    REFERENCES public.requests(id)
    ON DELETE RESTRICT,

    provider_id UUID NOT NULL
    REFERENCES public.providers(id)
    ON DELETE RESTRICT,

    assigned_by UUID NOT NULL
    REFERENCES public.staff(id)
    ON DELETE RESTRICT,

    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    unassigned_at TIMESTAMPTZ,

    CHECK (
        unassigned_at IS NULL
        OR unassigned_at >= assigned_at
    )
);

ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.status_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    request_id UUID NOT NULL
    REFERENCES public.requests(id)
    ON DELETE RESTRICT,

    old_status VARCHAR(20),

    new_status VARCHAR(20) NOT NULL,

    changed_by UUID
    REFERENCES public.staff(id)
    ON DELETE RESTRICT,

    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        (old_status IS NULL AND new_status = 'new'
         AND changed_by IS NULL)

        OR

        (old_status IS NOT NULL AND changed_by IS NOT NULL
         AND (
            (old_status = 'new' AND new_status = 'contacted')
            OR
            (old_status = 'contacted' AND new_status = 'matched')
            OR
            (old_status = 'matched' AND new_status = 'closed')
         ))
    )
);

ALTER TABLE public.status_events ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_requests_status
ON public.requests(status);

CREATE INDEX IF NOT EXISTS idx_requests_service_type
ON public.requests(service_type);

CREATE INDEX IF NOT EXISTS idx_requests_city_area
ON public.requests(city_area);

CREATE INDEX IF NOT EXISTS idx_requests_created_at
ON public.requests(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_status_events_request_id
ON public.status_events(request_id, changed_at);

CREATE INDEX IF NOT EXISTS idx_assignments_request_id
ON public.assignments(request_id);

CREATE INDEX IF NOT EXISTS idx_assignments_provider_id
ON public.assignments(provider_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_initial_status_event
ON public.status_events(request_id)
WHERE old_status IS NULL;