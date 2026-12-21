-- Create a PRIVATE Storage bucket named: lapak-downloads
-- Then run this policy in Supabase SQL Editor.
-- It allows signed-in users to read files from that bucket.
-- Keep the bucket PRIVATE.

drop policy if exists "Authenticated users can read LapakCerita downloads" on storage.objects;

create policy "Authenticated users can read LapakCerita downloads"
on storage.objects
for select
to authenticated
using (bucket_id = 'lapak-downloads');
