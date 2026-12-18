#!/usr/bin/env bash
# Launches, checks, or stops one host app and the local conference API. Usage is in ../SKILL.md.
set -euo pipefail

USAGE="usage: verify.sh <launch|doctor|judge|stop> ams"
ACTION=${1:?$USAGE}
SOCIETY=${2:?$USAGE}
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../../../.." && pwd)
field() { node "$HERE/lib.mjs" "$SOCIETY" "$1"; }

APP_DIR="$ROOT/$(field dir)"
PORT=$(field port)
NAME=$(field name)
RUN="$ROOT/.verify/run"
EVIDENCE="$ROOT/.verify/evidence/$SOCIETY"
APP_PID="$RUN/app-$SOCIETY.pid"
API_PID="$RUN/conference-api.pid"
API_PORT=8787
KEY_FILE="$RUN/$SOCIETY-conference-api.key"
# The local conference API serves HTTPS only, with a certificate this script makes; the app and the checks trust only it.
TLS_CERT="$RUN/conference-api-tls.crt"
TLS_KEY="$RUN/conference-api-tls.key"
mkdir -p "$RUN" "$EVIDENCE"

fail() { echo "FAIL: $*"; exit 1; }
ok() { echo "ok: $*"; }

load_env() {
  [ -f "$APP_DIR/.env.local" ] || fail "$(field dir)/.env.local is missing. Its settings are listed in the host app's README."
  set -a
  # shellcheck disable=SC1091
  . "$APP_DIR/.env.local"
  set +a
}

# A pid file names the process group this script started; alive means that group still runs.
alive() { [ -f "$1" ] && kill -0 "-$(cat "$1")" 2>/dev/null; }
# lsof finds the listener on a Mac; some Linux containers hide it from lsof, and fuser still sees it there.
listener() {
  local pid
  pid=$(lsof -nP -iTCP:"$1" -sTCP:LISTEN -t 2>/dev/null | head -1)
  [ -n "$pid" ] || pid=$(fuser -n tcp "$1" 2>/dev/null | awk '{print $1}')
  echo "$pid"
}
owned() { local pid; pid=$(listener "$2"); [ -n "$pid" ] && alive "$1" && [ "$(ps -o pgid= -p "$pid" | tr -d ' ')" = "$(cat "$1")" ]; }
http_code() { curl -s -o /dev/null -w '%{http_code}' "$@" || true; }
api_code() { http_code --cacert "$TLS_CERT" "$@"; }

# Starts a command in its own process group, so stop can end it and its children together.
start_group() {
  local pidfile=$1 log=$2 dir=$3
  shift 3
  set -m
  (cd "$dir" && exec nohup "$@") >"$log" 2>&1 </dev/null &
  echo $! >"$pidfile"
  set +m
}

wait_for() {
  local url=$1 want=$2
  for _ in $(seq 1 120); do
    [ "$(http_code "$url")" = "$want" ] && return 0
    sleep 0.5
  done
  return 1
}

api_wanted() { [[ "$CONFERENCE_API_URL" =~ ^https://(127\.0\.0\.1|localhost):$API_PORT/?$ ]]; }

# A fresh self-signed certificate for the local API, as the API's own start makes in its container.
make_tls() {
  (umask 077 && openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 2 -subj /CN=localhost \
    -addext "subjectAltName=IP:127.0.0.1,DNS:localhost" -keyout "$TLS_KEY" -out "$TLS_CERT" 2>/dev/null) ||
    fail "cannot make the conference API's certificate; is openssl installed?"
}
# Node trusts the local API's certificate only when this script started the API; otherwise nothing changes.
trust_api() { if api_wanted && [ -f "$TLS_CERT" ]; then export NODE_EXTRA_CA_CERTS="$TLS_CERT"; fi; }

# The local conference API's settings. Its databases live on API_DATABASE_URL's server (it needs pgcrypto), or on the host database's server when that is unset, as in CI.
api_env() {
  local base="${API_DATABASE_URL:-$HOST_DATABASE_URL}"
  export CONFERENCE_ADMIN_URL="$base" CONFERENCE_DATABASE_URL="$base"
  export CONTROL_DATABASE_URL="${base%/*}/host_app_api_control"
}
# The conference API lives in its own repository; set CONFERENCE_API_REPO, or keep a checkout beside this one.
API_REPO="${CONFERENCE_API_REPO:-$ROOT/../Conference-Matching-API}"
need_api_repo() {
  [ -d "$API_REPO/conference-api/data" ] || fail "no conference API checkout at $API_REPO; set CONFERENCE_API_REPO, then run npm ci there"
}
api_cli() { (cd "$API_REPO" && npm run -s cli --workspace=@repo/conference-data -- "$@"); }

# Every setup command upserts, so a rerun changes nothing. The society's key is new on each launch and lasts a day;
# the old ones are cancelled first, since a partner may hold at most two live keys for a conference.
prepare_api() {
  need_api_repo
  api_env
  (cd "$ROOT" && node --input-type=module -e "
    import postgres from 'postgres';
    const sql = postgres(process.env.CONFERENCE_ADMIN_URL, { max: 1, onnotice: () => {} });
    const [row] = await sql\`select 1 from pg_database where datname = 'host_app_api_control'\`;
    if (!row) await sql.unsafe('create database host_app_api_control');
    await sql.end();") || fail "cannot create the conference API's control database"
  api_cli migrate-control >/dev/null
  api_cli add-partner host-demo Host app demo >/dev/null
  local conference key_id
  conference="$(field conference)"
  api_cli create-conference "$conference" host-demo >/dev/null
  for key_id in $(api_cli list-keys | awk -v c="$conference" '$2 == "host-demo" && $3 == c && $NF == "live" { print $1 }'); do
    api_cli cancel-key "$key_id" >/dev/null
  done
  (umask 077 && api_cli issue-key host-demo "$conference" 1 >"$KEY_FILE")
}

api_key() { [ -f "$KEY_FILE" ] && cat "$KEY_FILE" || echo "$CONFERENCE_API_KEY"; }

api_answers() {
  [ "$(api_code -X POST "$CONFERENCE_API_URL/v1/conferences/$(field conference)/matches:search" \
    -H "authorization: Bearer $(api_key)" -H 'content-type: application/json' \
    -d "{\"likeTalks\":[\"$(field sampleTalk)\"]}")" = "200" ]
}

launch() {
  load_env
  rm -f "$RUN/$SOCIETY-state.json" "$RUN/$SOCIETY-owner-state.json"
  if [ -n "$(listener "$PORT")" ] && ! owned "$APP_PID" "$PORT"; then
    fail "port $PORT is in use by pid $(listener "$PORT"), which this skill did not start. Stop it first."
  fi
  alive "$APP_PID" && fail "$SOCIETY is already running from this skill. Run: verify.sh stop $SOCIETY"

  echo "loading the $SOCIETY programme (migrates first; safe to rerun)"
  (cd "$ROOT" && npm run load --silent --workspace=@repo/host-store -- "$SOCIETY") >"$RUN/load-$SOCIETY.log" 2>&1 ||
    { tail -20 "$RUN/load-$SOCIETY.log"; fail "load failed; is Postgres up at HOST_DATABASE_URL?"; }

  if api_wanted; then
    echo "preparing the local conference API (control database, partner, conferences, a key)"
    prepare_api
    if [ -z "$(listener "$API_PORT")" ]; then
      echo "starting the conference API on port $API_PORT"
      make_tls
      PORT="$API_PORT" MATCHING_ENGINE=placeholder APP_MODE=test TLS_CERT_FILE="$TLS_CERT" TLS_KEY_FILE="$TLS_KEY" \
        start_group "$API_PID" "$RUN/conference-api.log" "$API_REPO" npm run start --workspace=@repo/conference-api-backend
      for _ in $(seq 1 60); do [ "$(api_code "https://127.0.0.1:$API_PORT/")" != "000" ] && break; sleep 0.5; done
      [ "$(api_code "https://127.0.0.1:$API_PORT/")" != "000" ] || { tail -20 "$RUN/conference-api.log"; fail "the conference API did not start"; }
    fi
  fi
  trust_api
  export CONFERENCE_API_KEY="$(api_key)"

  echo "sending the programme to the conference API"
  (cd "$ROOT" && npm run sync --silent --workspace=@repo/host-backend) | tail -1
  api_wanted && api_cli seed-matches "$(field conference)" placeholder >/dev/null

  echo "building $SOCIETY"
  (cd "$ROOT" && npm run build --workspace="$(field dir)") >"$RUN/build-$SOCIETY.log" 2>&1 ||
    { tail -30 "$RUN/build-$SOCIETY.log"; fail "build failed"; }

  start_group "$APP_PID" "$RUN/app-$SOCIETY.log" "$APP_DIR" "$ROOT/node_modules/.bin/next" start --port "$PORT"
  wait_for "http://localhost:$PORT/sign-in" 200 || { tail -20 "$RUN/app-$SOCIETY.log"; fail "$SOCIETY did not answer on port $PORT"; }
  echo "READY $SOCIETY http://localhost:$PORT (process group $(cat "$APP_PID"))"
}

doctor() {
  load_env
  trust_api
  owned "$APP_PID" "$PORT" && ok "$SOCIETY listens on $PORT, started by this skill" ||
    fail "nothing this skill started listens on $PORT. Run: verify.sh launch $SOCIETY"
  curl -s "http://localhost:$PORT/sign-in" | grep -q "$NAME" && ok "the sign-in page names $NAME" ||
    fail "http://localhost:$PORT/sign-in does not name $NAME; another app may hold the port"
  local talks
  talks=$(cd "$ROOT" && node --input-type=module -e "
    import postgres from 'postgres';
    const sql = postgres(process.env.HOST_DATABASE_URL, { max: 1, onnotice: () => {} });
    const [row] = await sql\`select count(*)::int as n from \${sql('$(field schema)')}.talks\`;
    console.log(row.n); await sql.end();" 2>/dev/null) || fail "cannot read $(field schema).talks at HOST_DATABASE_URL"
  [ "$talks" -gt 0 ] && ok "the store holds $talks $SOCIETY talks" || fail "the store holds no $SOCIETY talks"
  api_answers && ok "the conference API at $CONFERENCE_API_URL answers for $(field conference) with this run's key" ||
    fail "the conference API at $CONFERENCE_API_URL does not answer matches:search for $(field sampleTalk)"
  if api_wanted && ! owned "$API_PID" "$API_PORT"; then
    echo "note: the conference API on $API_PORT was not started by this skill"
  fi
}

# The local API judges a restriction only when asked, so a search made after launch waits until this answers it.
judge() {
  load_env
  api_wanted || fail "CONFERENCE_API_URL is not the local conference API"
  need_api_repo
  api_env
  api_cli seed-matches "$(field conference)" placeholder
}

stop() {
  if alive "$APP_PID"; then kill -TERM "-$(cat "$APP_PID")" && echo "stopped $SOCIETY"; fi
  rm -f "$APP_PID" "$RUN/$SOCIETY-state.json" "$RUN/$SOCIETY-owner-state.json"
  local other
  for other in "$RUN"/app-*.pid; do alive "$other" && { echo "kept the conference API: $(basename "$other" .pid) still runs"; return; }; done
  if alive "$API_PID"; then kill -TERM "-$(cat "$API_PID")" && echo "stopped the conference API"; fi
  rm -f "$API_PID" "$KEY_FILE" "$TLS_CERT" "$TLS_KEY"
  echo "evidence kept in .verify/evidence/$SOCIETY"
}

case "$ACTION" in
  launch) launch ;;
  doctor) doctor ;;
  judge) judge ;;
  stop) stop ;;
  *) fail "$USAGE" ;;
esac
