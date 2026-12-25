-- Found by careers-selftest on the live server: nobody who is not signed in could upload a CV ("permission denied for function staff_can").
-- These rules only ever let signed-in people in; for visitors they could not even be checked, and that refused the whole upload. Same rules, now only asked for signed-in accounts.
alter policy "own documents files" on storage.objects to authenticated;
alter policy "staff write student files" on storage.objects to authenticated;
alter policy "partner writes pending student documents" on storage.objects to authenticated;
alter policy "partner reads own students stored documents" on storage.objects to authenticated;
