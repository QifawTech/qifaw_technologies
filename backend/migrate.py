"""
Automatic SQL migration runner for EC2 deployments.
Runs any unapplied *.sql files in backend/migrations/ in sorted order
and records them in the `schema_migrations` table.
"""
import os
import sys
from dotenv import load_dotenv
import mysql.connector

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

from config import Config  # noqa: E402

MIGRATIONS_DIR = os.path.join(BASE_DIR, "migrations")


def split_sql_statements(sql_text):
    """Split a SQL script into individual statements, respecting quotes and comments."""
    statements = []
    current = []
    in_single = False
    in_double = False
    in_backtick = False
    in_line_comment = False
    in_block_comment = False
    i = 0
    n = len(sql_text)

    while i < n:
        ch = sql_text[i]
        nxt = sql_text[i + 1] if i + 1 < n else ""

        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
                current.append(ch)
            i += 1
            continue

        if in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 2
            else:
                i += 1
            continue

        if not in_single and not in_double and not in_backtick:
            if ch == "-" and nxt == "-":
                in_line_comment = True
                i += 2
                continue
            if ch == "#":
                in_line_comment = True
                i += 1
                continue
            if ch == "/" and nxt == "*":
                in_block_comment = True
                i += 2
                continue

        if ch == "'" and not in_double and not in_backtick:
            if in_single and nxt == "'":
                current.append("''")
                i += 2
                continue
            if not (in_single and i > 0 and sql_text[i - 1] == "\\"):
                in_single = not in_single
        elif ch == '"' and not in_single and not in_backtick:
            if not (in_double and i > 0 and sql_text[i - 1] == "\\"):
                in_double = not in_double
        elif ch == "`" and not in_single and not in_double:
            in_backtick = not in_backtick
        elif ch == ";" and not in_single and not in_double and not in_backtick:
            stmt = "".join(current).strip()
            if stmt:
                statements.append(stmt)
            current = []
            i += 1
            continue

        current.append(ch)
        i += 1

    trailing = "".join(current).strip()
    if trailing:
        statements.append(trailing)
    return statements


def run_migrations():
    if not os.path.isdir(MIGRATIONS_DIR):
        print("No migrations directory found; skipping.")
        return

    sql_files = sorted(
        f for f in os.listdir(MIGRATIONS_DIR)
        if f.endswith(".sql") and os.path.isfile(os.path.join(MIGRATIONS_DIR, f))
    )

    conn = mysql.connector.connect(
        host=Config.DB_HOST,
        port=Config.DB_PORT,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        charset="utf8mb4",
        use_pure=True,
        auth_plugin="mysql_native_password",
        connection_timeout=10,
    )

    try:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS schema_migrations (
                filename VARCHAR(255) PRIMARY KEY,
                applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB
            """
        )
        conn.commit()

        cur.execute("SELECT filename FROM schema_migrations")
        applied = {row[0] for row in cur.fetchall()}

        pending = [f for f in sql_files if f not in applied]
        if not pending:
            print("No pending migrations.")
            return

        for filename in pending:
            filepath = os.path.join(MIGRATIONS_DIR, filename)
            with open(filepath, "r", encoding="utf-8") as fh:
                sql_text = fh.read()

            statements = split_sql_statements(sql_text)
            print(f"Applying migration: {filename} ({len(statements)} statement(s))")
            for stmt in statements:
                cur.execute(stmt)

            cur.execute(
                "INSERT INTO schema_migrations (filename) VALUES (%s)",
                (filename,),
            )
            conn.commit()
            print(f"Applied: {filename}")
    except Exception as exc:
        try:
            conn.rollback()
        except Exception:
            pass
        print(f"Migration failed: {exc}", file=sys.stderr)
        sys.exit(1)
    finally:
        conn.close()


if __name__ == "__main__":
    run_migrations()
