-- Add announcement expiration and per-announcement notification duration.
ALTER TABLE public.news
    ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS notification_duration_seconds INTEGER;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'news_notification_duration_bounds'
          AND conrelid = 'public.news'::regclass
    ) THEN
        ALTER TABLE public.news
            ADD CONSTRAINT news_notification_duration_bounds
            CHECK (
                notification_duration_seconds IS NULL
                OR notification_duration_seconds BETWEEN 5 AND 120
            );
    END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.news_notification_receipts (
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    news_id UUID NOT NULL REFERENCES public.news(id) ON DELETE CASCADE,
    delivered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, news_id)
);

ALTER TABLE public.news_notification_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.news_notification_receipts FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.news_notification_receipts TO authenticated;

DROP POLICY IF EXISTS "Users can read their own news notification receipts"
    ON public.news_notification_receipts;
CREATE POLICY "Users can read their own news notification receipts"
    ON public.news_notification_receipts FOR SELECT TO authenticated
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can create their own news notification receipts"
    ON public.news_notification_receipts;
CREATE POLICY "Users can create their own news notification receipts"
    ON public.news_notification_receipts FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
    ) AND NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'news'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.news;
    END IF;
END;
$$;
