# Database setup

Use a new development Supabase project. Review the migrations before running them. Do not run the local auth stub on Supabase.

1. In the SQL Editor run migration files in numeric order through 0011_admin_customers.sql. Apply only migrations not already recorded on an existing project. Back up existing data before applying new migrations.
2. Create a public Storage bucket named product-images for public product photos. Restrict allowed MIME types to JPEG and PNG and size to 3 MB.
3. Generate the import with python scripts/import_catalogue.py. Review and run supabase/catalogue_seed.sql only in the development project. Imported products start unpublished with zero stock.
4. Create the owner's user in Authentication, disable public signups and insert its UUID in admin_profiles using the SQL Editor.
5. Sign in at /admin, verify inventory and publish the products.

~~~sql
insert into admin_profiles(user_id) values ('OWNER-USER-UUID');
~~~

This is a template. Substitute the actual owner UUID. Database operations require your approval and are never run by the application setup scripts.
