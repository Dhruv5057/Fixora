CREATE OR REPLACE FUNCTION public.assign_provider(
    p_request_id UUID,
    p_provider_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_request public.requests%ROWTYPE;
    v_provider public.providers%ROWTYPE;
    v_assignment_id UUID;

BEGIN

    -- Check staff authorization
    IF NOT EXISTS (
        SELECT 1
        FROM public.staff
        WHERE id = auth.uid()
        AND is_active = TRUE
    ) THEN
        RAISE EXCEPTION 'Unauthorized staff member'
        USING ERRCODE = '42501';
    END IF;

    -- Fetch request
    SELECT * INTO v_request
    FROM public.requests
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Request not found';
    END IF;

    -- Check request status
    IF v_request.status = 'closed' THEN
        RAISE EXCEPTION 'Cannot assign a closed request';
    END IF;

    -- Fetch provider
    SELECT * INTO v_provider
    FROM public.providers
    WHERE id = p_provider_id
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Provider not found';
    END IF;

    -- Check provider availability
    IF v_provider.is_active = FALSE THEN
        RAISE EXCEPTION 'Provider is inactive';
    END IF;

    -- Check service type
    IF v_request.service_type <> v_provider.service_type THEN
        RAISE EXCEPTION 'Service type mismatch';
    END IF;

    -- Prevent duplicate assignment
    IF EXISTS (
        SELECT 1
        FROM public.assignments
        WHERE request_id = p_request_id
        AND provider_id = p_provider_id
        AND unassigned_at IS NULL
    ) THEN
        RAISE EXCEPTION 'Provider already assigned';
    END IF;

    -- End previous assignment
    UPDATE public.assignments
    SET unassigned_at = clock_timestamp()
    WHERE request_id = p_request_id
    AND unassigned_at IS NULL;

    -- Create new assignment
    INSERT INTO public.assignments (
        request_id,
        provider_id,
        assigned_by,
        assigned_at
    )
    VALUES (
        p_request_id,
        p_provider_id,
        auth.uid(),
        clock_timestamp()
    )
    RETURNING id INTO v_assignment_id;

    RETURN v_assignment_id;

END;
$$;

REVOKE ALL ON FUNCTION public.assign_provider(UUID, UUID)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.assign_provider(UUID, UUID)
TO authenticated;

REVOKE INSERT, UPDATE, DELETE
ON public.assignments
FROM anon, authenticated;