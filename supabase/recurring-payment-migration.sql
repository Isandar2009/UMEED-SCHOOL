-- Apply after the base schema and account-management migrations.
-- When an invoice is marked paid, create the next month's pending invoice.

CREATE OR REPLACE FUNCTION public.create_next_month_payment()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
    next_month_start DATE;
    next_month_end DATE;
    next_due_date DATE;
    next_month_name TEXT;
    uzbek_months TEXT[] := ARRAY[
        'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
        'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'
    ];
    english_months TEXT[] := ARRAY[
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
BEGIN
    IF OLD.status = 'paid' OR NEW.status <> 'paid' THEN
        RETURN NEW;
    END IF;

    next_month_start := (
        date_trunc('month', GREATEST(NEW.due_date, CURRENT_DATE)::timestamp) + interval '1 month'
    )::date;
    next_month_end := (next_month_start + interval '1 month')::date;
    next_due_date := next_month_start + 4;

    PERFORM pg_advisory_xact_lock(
        hashtext(NEW.student_id::text),
        EXTRACT(YEAR FROM next_month_start)::integer * 100
            + EXTRACT(MONTH FROM next_month_start)::integer
    );

    IF EXISTS (
        SELECT 1
        FROM public.payments p
        WHERE p.student_id = NEW.student_id
          AND p.due_date >= next_month_start
          AND p.due_date < next_month_end
    ) THEN
        RETURN NEW;
    END IF;

    IF NEW.month = lower(NEW.month) THEN
        next_month_name := uzbek_months[EXTRACT(MONTH FROM next_due_date)::integer]
            || ' ' || EXTRACT(YEAR FROM next_due_date)::integer;
    ELSE
        next_month_name := english_months[EXTRACT(MONTH FROM next_due_date)::integer]
            || ' ' || EXTRACT(YEAR FROM next_due_date)::integer;
    END IF;

    INSERT INTO public.payments (student_id, month, amount, status, due_date)
    VALUES (NEW.student_id, next_month_name, NEW.amount, 'pending', next_due_date);

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS create_next_month_payment_after_paid ON public.payments;

CREATE TRIGGER create_next_month_payment_after_paid
    AFTER UPDATE OF status ON public.payments
    FOR EACH ROW
    WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'paid')
    EXECUTE FUNCTION public.create_next_month_payment();
