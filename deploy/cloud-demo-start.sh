#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
test -n "${DEMO_ADMIN_PASSWORD:-}" || { echo 'Falta DEMO_ADMIN_PASSWORD'; exit 1; }
test -n "${DEMO_OWNER_PASSWORD:-}" || { echo 'Falta DEMO_OWNER_PASSWORD'; exit 1; }
test "${DEMO_ADMIN_PASSWORD}" != "${DEMO_OWNER_PASSWORD}" || { echo 'Las dos credenciales deben ser distintas'; exit 1; }
export APP_ORIGIN="${RENDER_EXTERNAL_URL:-${DEMO_PUBLIC_ORIGIN:-}}"
[[ "$APP_ORIGIN" == https://* ]] || { echo 'Configurá un origen HTTPS para la demo'; exit 1; }
export PUBLIC_SITE_URL="$APP_ORIGIN" NODE_ENV=production HOST=0.0.0.0
export PORT="${PORT:-10000}" STORAGE_DIR=/demo/photos PUBLIC_DIST=/app/dist ADMIN_DIST=/app/admin/dist
export UV_THREADPOOL_SIZE=1 NODE_OPTIONS=--max-old-space-size=160 MALLOC_ARENA_MAX=2
# No database mounts: every start is an isolated, fresh sandbox.
state=$(mktemp -d /tmp/cars-demo.XXXXXXXX)
chmod 755 "$state"
install -d -o mysql -g mysql "$state/db" "$state/run"
install -d -o node -g node "$STORAGE_DIR"
mariadb-install-db --user=mysql --datadir="$state/db" --auth-root-authentication-method=socket --skip-test-db >/dev/null
mariadbd --user=mysql --datadir="$state/db" --socket="$state/run/db.sock" --pid-file="$state/run/db.pid" --bind-address=127.0.0.1 --port=3306 --innodb-buffer-pool-size=64M --key-buffer-size=8M --max-connections=20 --performance-schema=OFF --tmp-table-size=8M --max-heap-table-size=8M --skip-log-bin --log-error="$state/db/server.log" &
db_pid=$!
web_pid=
finish() {
  if [[ -n "$web_pid" ]]; then kill "$web_pid" 2>/dev/null || true; fi
  kill "$db_pid" 2>/dev/null || true
  wait || true
}
trap finish EXIT
trap 'exit 0' TERM INT
for ((i=0;i<60;i++)); do
  mariadb-admin --socket="$state/run/db.sock" ping --silent && break
  kill -0 "$db_pid" || exit 1
  sleep 1
done
mariadb-admin --socket="$state/run/db.sock" ping --silent
dbpass=$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')
mariadb --socket="$state/run/db.sock" <<SQL
CREATE DATABASE carsmotion_demo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cars_demo'@'127.0.0.1' IDENTIFIED BY '$dbpass';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, REFERENCES, INDEX, ALTER ON carsmotion_demo.* TO 'cars_demo'@'127.0.0.1';
SQL
# mysql2 now parses MariaDB JSON metadata by default; the existing seed hashes raw JSON text.
# Keep the connection's JSON strings intact; db.ts still parses its explicitly named JSON fields.
export DATABASE_URL="mysql://cars_demo:$dbpass@127.0.0.1:3306/carsmotion_demo?jsonStrings=true"
cd /app/backend
# Seed with original portfolio fixtures, not external or production data.
runuser -u node -- node cloud-demo-init.mjs
unset DEMO_ADMIN_PASSWORD DEMO_OWNER_PASSWORD dbpass
runuser -u node -- node dist/server.js &
web_pid=$!
wait -n "$db_pid" "$web_pid"
