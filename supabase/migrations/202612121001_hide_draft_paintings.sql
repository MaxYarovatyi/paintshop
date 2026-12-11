-- Hides draft paintings from visitors. Requires 202612121000_painting_status_draft.sql.
-- Visitors (anon) could read every painting outside a Coming soon series; now drafts are
-- excluded too. Photos follow automatically: the public read policy on product_images only
-- returns images whose painting the visitor can read.
-- Admin access is unchanged ("Admins manage products").
-- Re-runnable: the policy is dropped and recreated in one transaction.

begin;

drop policy if exists "Public can read released paintings" on public.products;

create policy "Public can read released paintings" on public.products
  for select
  to anon
  using (
    status <> 'draft'::public.painting_status
    and (
      series_id is null
      or exists (
        select 1
        from public.series s
        where s.id = products.series_id
          and s.status <> 'coming'::public.series_status
      )
    )
  );

commit;
