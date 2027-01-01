-- Remove existing table permissions

REVOKE ALL ON
    public.requests,
    public.providers,
    public.staff,
    public.assignments,
    public.status_events
FROM PUBLIC, anon, authenticated;


-- Anonymous customer permissions

GRANT INSERT (
    id,
    name,
    phone,
    service_type,
    city_area,
    preferred_date,
    language,
    notes
)
ON public.requests TO anon;


-- Staff read permissions

GRANT SELECT ON
    public.requests,
    public.providers,
    public.staff,
    public.assignments,
    public.status_events
TO authenticated;


-- Only allow status updates

GRANT UPDATE (status)
ON public.requests
TO authenticated;

CREATE POLICY "Staff can read own active profile"
ON public.staff
FOR SELECT
TO authenticated
USING (
    id = (SELECT auth.uid())
    AND is_active = TRUE
);


CREATE POLICY "Customers can submit requests"
ON public.requests
FOR INSERT
TO anon
WITH CHECK (
    status = 'new'
    AND char_length(trim(name)) BETWEEN 2 AND 90
    AND char_length(trim(city_area)) BETWEEN 2 AND 120
    AND phone ~ '^([+]91[ -]?)?[6-9][0-9]{9}$'
    AND preferred_date >=
        (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE
    AND (notes IS NULL OR char_length(notes) <= 800)
);

CREATE POLICY "Active staff can update request status"
ON public.requests
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.staff
        WHERE id = (SELECT auth.uid())
        AND is_active = TRUE
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.staff
        WHERE id = (SELECT auth.uid())
        AND is_active = TRUE
    )
);

-- Providers

CREATE POLICY "Active staff can read providers"
ON public.providers
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.staff
        WHERE id = (SELECT auth.uid())
        AND is_active = TRUE
    )
);


-- Assignments

CREATE POLICY "Active staff can read assignments"
ON public.assignments
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.staff
        WHERE id = (SELECT auth.uid())
        AND is_active = TRUE
    )
);


-- Status history

CREATE POLICY "Active staff can read status events"
ON public.status_events
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.staff
        WHERE id = (SELECT auth.uid())
        AND is_active = TRUE
    )
);

CREATE POLICY "Active staff can read requests"
ON public.requests
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.staff
        WHERE id = (SELECT auth.uid())
        AND is_active = TRUE
    )
);