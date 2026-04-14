# DEVI FINANCIERS Website

This is a responsive business website for **DEVI FINANCIERS**, a gold loan company with 20 years of experience.

## Files Included

- `index.html` - Home page with value proposition and portfolio highlights
- `about.html` - Company background and trust factors
- `services.html` - Service offerings and loan process
- `contact.html` - Contact details and enquiry form
- `admin.html` - Admin dashboard for viewing enquiries and read status
- `css/styles.css` - Shared styles and responsive layout
- `js/main.js` - Mobile navigation and enquiry form + Supabase submit logic
- `js/admin.js` - Fetch and render enquiry cards, then mark unread as read
- `js/supabase-config.js` - Supabase URL/key/table configuration
- `supabase-schema.sql` - SQL for creating enquiry table and insert policy

## How to Run

1. Open the project folder in your browser.
2. Double-click `index.html` to launch the site.

For deployment, you can upload all files to any static hosting platform.

## Supabase Integration Setup

1. Open your Supabase project SQL editor and run `supabase-schema.sql`.
2. In `js/supabase-config.js`, add:
   - `url`: your Supabase project URL
   - `anonKey`: your Supabase anon public key
   - `table`: table name (default is `loan_enquiries`)
3. Keep `contact.html` scripts in this order:
   - Supabase CDN script
   - `js/supabase-config.js`
   - `js/main.js`
4. Open `contact.html`, submit the form, and check the `loan_enquiries` table for new records.
5. Open `admin.html` to view all records as cards. Unread rows are marked as read after loading.

### If your table already exists

Run these SQL commands once:

```sql
alter table public.loan_enquiries
  add column if not exists is_read boolean not null default false,
  add column if not exists read_at timestamptz;

drop policy if exists "Allow public select for admin page" on public.loan_enquiries;
create policy "Allow public select for admin page"
on public.loan_enquiries
for select
to anon
using (true);

drop policy if exists "Allow public update read status" on public.loan_enquiries;
create policy "Allow public update read status"
on public.loan_enquiries
for update
to anon
using (true)
with check (true);
```
