CREATE OR REPLACE FUNCTION public.log_new_request()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    INSERT INTO public.status_events (
        request_id,
        old_status,
        new_status,
        changed_by
    )
    VALUES (
        NEW.id,
        NULL,
        NEW.status,
        NULL
    );

    RETURN NEW;

END;
$$;

CREATE OR REPLACE FUNCTION public.validate_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    IF NOT EXISTS (
        SELECT 1
        FROM public.staff
        WHERE id = auth.uid()
        AND is_active = TRUE
    ) THEN
        RAISE EXCEPTION 'Unauthorized staff member'
        USING ERRCODE = '42501';
    END IF;

    IF OLD.status = 'closed' THEN
        RAISE EXCEPTION 'Closed requests cannot be reopened';
    END IF;

    IF NOT (
        (OLD.status = 'new'
         AND NEW.status = 'contacted')

        OR

        (OLD.status = 'contacted'
         AND NEW.status = 'matched')

        OR

        (OLD.status = 'matched'
         AND NEW.status = 'closed')
    ) THEN
        RAISE EXCEPTION 'Invalid status transition';
    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER trigger_validate_status_change
BEFORE UPDATE OF status ON public.requests
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION public.validate_status_change();

CREATE OR REPLACE FUNCTION public.log_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    INSERT INTO public.status_events (
        request_id,
        old_status,
        new_status,
        changed_by
    )
    VALUES (
        NEW.id,
        OLD.status,
        NEW.status,
        auth.uid()
    );

    RETURN NEW;

END;
$$;


CREATE TRIGGER trigger_log_status_change
AFTER UPDATE OF status ON public.requests
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION public.log_status_change();


CREATE TRIGGER trigger_log_new_request
AFTER INSERT ON public.requests
FOR EACH ROW
EXECUTE FUNCTION public.log_new_request();