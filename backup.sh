#!/usr/bin/env bash
set -euo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
cd -- "$(dirname -- "$0")"
if [ "$(id -u)" != '0' ]; then printf '%s\n' 'Gebruik sudo bash backup.sh /pad/op/andere/schijf'; exit 1; fi
if [ "$#" -ne 1 ] || [ ! -d "$1" ]; then printf '%s\n' 'Geef een bestaande back-upmap op, bij voorkeur op een andere schijf.'; exit 1; fi
destination="$(realpath -- "$1")"
case "$destination" in "$PWD"|"$PWD"/*) printf '%s\n' 'Kies een back-upmap buiten deze projectmap.'; exit 1;; esac
for required in .env data/dashboard.sqlite data/master.key projects.json compose.yaml; do
  if [ ! -f "$required" ]; then printf 'Back-up afgebroken: %s ontbreekt.\n' "$required"; exit 1; fi
done
source_uuid="$(findmnt -n -o UUID -T "$PWD/data" | head -n 1 | tr -d '[:space:]')"
destination_uuid="$(findmnt -n -o UUID -T "$destination" | head -n 1 | tr -d '[:space:]')"
system_uuid="$(findmnt -n -o UUID -T / | head -n 1 | tr -d '[:space:]')"
if [ -z "$source_uuid" ] || [ -z "$destination_uuid" ] || [ "$source_uuid" = "$destination_uuid" ] || [ "$destination_uuid" = "$system_uuid" ]; then
  printf '%s\n' 'Back-up afgebroken: kies een aangekoppelde map op een ander bestandssysteem dan de dashboardgegevens.'
  exit 1
fi
umask 077
exec 9>data/.backup.lock
if ! flock -n 9; then printf '%s\n' 'Er loopt al een dashboardback-up.'; exit 0; fi
was_running=0
temporary=''
restore_service() {
  result=$?
  trap - EXIT
  if [ -n "$temporary" ] && [ -f "$temporary" ]; then rm -- "$temporary" || result=1; fi
  if [ "$was_running" = 1 ]; then docker compose -p projectcontrol start dashboard || result=1; fi
  exit "$result"
}
trap restore_service EXIT
if [ -n "$(docker compose -p projectcontrol ps -q --status running dashboard)" ]; then
  was_running=1
  docker compose -p projectcontrol stop dashboard
fi
temporary="$(mktemp "$destination/projectcontrol-$(date +%Y%m%d-%H%M%S).XXXXXX")"
archive="$temporary.tar.gz"
tar -czf "$temporary" -- data .env projects.json compose.yaml package.json
mv -- "$temporary" "$archive"
temporary=''
printf 'Consistente back-up opgeslagen: %s\n' "$archive"
# Bewaar alleen de nieuwste KEEP back-ups (standaard 7) van dit script in de doelmap; oudere worden verwijderd.
keep="${KEEP:-7}"
case "$keep" in ''|*[!0-9]*) keep=7;; esac
if [ "$keep" -ge 1 ]; then
  find "$destination" -maxdepth 1 -type f -name 'projectcontrol-*.tar.gz' -printf '%T@ %p\n' | sort -rn | tail -n +"$((keep + 1))" | cut -d' ' -f2- | while IFS= read -r old; do
    rm -- "$old" && printf 'Oude back-up verwijderd: %s\n' "$old"
  done
fi
printf '%s\n' 'Deze back-up bevat ontsleutelsleutels en toegangssleutels. Bewaar hem privé of aanvullend versleuteld.'
