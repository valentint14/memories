#!/bin/sh
# Curăță din Umami datele de vizitare mai vechi de 12 luni (politica de confidențialitate promite
# 12 luni; Umami nu curăță singur). Rulat lunar din cron (docs/livrare-server-propriu.md › 10).
# Altă perioadă: UMAMI_RETENTION_MONTHS=6 ./umami-retention.sh
set -eu
cd "$(dirname "$0")"
months="${UMAMI_RETENTION_MONTHS:-12}"
case "$months" in
  '' | *[!0-9]*) echo "UMAMI_RETENTION_MONTHS trebuie să fie un număr întreg de luni" >&2; exit 1 ;;
esac
docker compose --profile stats exec -T umami-db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' <<SQL
begin;
delete from event_data    where created_at < now() - interval '$months months';
delete from session_data  where created_at < now() - interval '$months months';
delete from website_event where created_at < now() - interval '$months months';
delete from session       where created_at < now() - interval '$months months';
commit;
SQL
