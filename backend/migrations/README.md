# Database Migrations

Whenever you need a MySQL schema or data change (e.g. `ALTER TABLE`, `CREATE TABLE`), add a new numbered `.sql` file here:

- `001_add_example_column.sql`
- `002_create_example_table.sql`

On every `git push` to `main`, GitHub Actions automatically runs `python backend/migrate.py` on EC2 before restarting the backend:
- Each `.sql` file runs **only once** (tracked in the `schema_migrations` table).
- Never edit an already-pushed `.sql` file — create a new numbered file for any follow-up change.
