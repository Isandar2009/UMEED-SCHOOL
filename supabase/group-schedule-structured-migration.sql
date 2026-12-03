ALTER TABLE public.groups
  ADD COLUMN IF NOT EXISTS schedule_days SMALLINT[],
  ADD COLUMN IF NOT EXISTS schedule_start_time TIME,
  ADD COLUMN IF NOT EXISTS schedule_end_time TIME;

WITH legacy AS (
  SELECT
    id,
    schedule,
    ARRAY(
      SELECT DISTINCT CASE token
        WHEN 'dushanba' THEN 1 WHEN 'monday' THEN 1 WHEN 'mon' THEN 1
        WHEN 'seshanba' THEN 2 WHEN 'tuesday' THEN 2 WHEN 'tue' THEN 2 WHEN 'tues' THEN 2
        WHEN 'chorshanba' THEN 3 WHEN 'wednesday' THEN 3 WHEN 'wed' THEN 3
        WHEN 'payshanba' THEN 4 WHEN 'thursday' THEN 4 WHEN 'thu' THEN 4 WHEN 'thur' THEN 4 WHEN 'thurs' THEN 4
        WHEN 'juma' THEN 5 WHEN 'friday' THEN 5 WHEN 'fri' THEN 5
        WHEN 'shanba' THEN 6 WHEN 'saturday' THEN 6 WHEN 'sat' THEN 6
        WHEN 'yakshanba' THEN 7 WHEN 'sunday' THEN 7 WHEN 'sun' THEN 7
        ELSE token::SMALLINT
      END
      FROM regexp_split_to_table(lower(schedule), '[^[:alnum:]]+') AS token
      WHERE token IN (
        'dushanba', 'monday', 'mon', 'seshanba', 'tuesday', 'tue', 'tues',
        'chorshanba', 'wednesday', 'wed', 'payshanba', 'thursday', 'thu', 'thur', 'thurs',
        'juma', 'friday', 'fri', 'shanba', 'saturday', 'sat', 'yakshanba', 'sunday', 'sun'
      ) OR token ~ '^[1-7]$'
    )::SMALLINT[] AS days,
    substring(schedule FROM '((?:[01]?[0-9]|2[0-3]):[0-5][0-9])') AS first_time,
    substring(schedule FROM '-[[:space:]]*((?:[01]?[0-9]|2[0-3]):[0-5][0-9])') AS second_time
  FROM public.groups
  WHERE schedule_days IS NULL
)
UPDATE public.groups AS groups
SET
  schedule_days = legacy.days,
  schedule_start_time = CASE WHEN legacy.first_time IS NOT NULL THEN legacy.first_time::TIME END,
  schedule_end_time = CASE WHEN legacy.second_time IS NOT NULL THEN legacy.second_time::TIME END
FROM legacy
WHERE groups.id = legacy.id
  AND cardinality(legacy.days) > 0
  AND legacy.first_time IS NOT NULL
  AND legacy.second_time IS NOT NULL;
