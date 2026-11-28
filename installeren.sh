#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
if [ "$(id -u)" != "0" ]; then
  printf '%s\n' 'Start dit eenmalig met: sudo bash installeren.sh'
  exit 1
fi
expected_uuid='bff6183f-a341-4225-a401-2be8837b0410'
actual_uuid="$(findmnt -n -o UUID -T "$PWD" | head -n 1 | tr -d '[:space:]')"
if [ "$actual_uuid" != "$expected_uuid" ]; then
  printf '%s\n' 'Gestopt: dit pakket staat niet op de eerder gekozen Kingston XS2000.' 'Er is niets aan Docker of bestaande schijven gewijzigd.'
  exit 1
fi
command -v docker >/dev/null
command -v openssl >/dev/null
docker compose version >/dev/null
if [ -L data ] || [ -L .env ]; then
  printf '%s\n' 'Gestopt: data of .env mag geen symbolische koppeling zijn.'
  exit 1
fi
if [ ! -d data ]; then
  install -d -m 700 -o 1000 -g 1000 data
elif [ "$(stat -c %u data)" != '1000' ]; then
  printf '%s\n' 'De bestaande datamap heeft een andere eigenaar. Gestopt zonder rechten te wijzigen.'
  exit 1
fi
if [ ! -f .env ]; then
  printf '\nLAN-adressen van deze NAS: %s\n' "$(hostname -I)"
  read -r -p 'Welk lokaal IPv4-adres moet het dashboard gebruiken? ' nas_ip
  if ! printf '%s' "$nas_ip" | grep -Eq '^(10\.[0-9]+\.[0-9]+\.[0-9]+|192\.168\.[0-9]+\.[0-9]+|172\.(1[6-9]|2[0-9]|3[01])\.[0-9]+\.[0-9]+)$'; then
    printf '%s\n' 'Gebruik een privé IPv4-adres van je NAS.'
    exit 1
  fi
  if ! ip -4 -o address show | awk '{print $4}' | cut -d/ -f1 | grep -Fxq "$nas_ip"; then
    printf '%s\n' 'Dit adres staat niet op een netwerkinterface van deze NAS. Gestopt.'
    exit 1
  fi
  umask 077
  password="$(openssl rand -hex 20)"
  logger_token="$(openssl rand -hex 32)"
  printf 'DASHBOARD_BIND_IP=%s\nDASHBOARD_PORT=3080\nDASHBOARD_PASSWORD=%s\nLOGGER_TOKEN=%s\nCOOKIE_SECURE=false\nPUBLIC_ORIGIN=http://%s:3080\n' "$nas_ip" "$password" "$logger_token" "$nas_ip" > .env
  printf '\nBewaar dit dashboardwachtwoord in je wachtwoordmanager:\n%s\n\n' "$password"
else
  printf '%s\n' 'Bestaande .env en datamap blijven behouden.'
fi
docker compose -p projectcontrol config --quiet
docker compose -p projectcontrol up -d --build --pull always
printf '\n%s\n' 'Installatie gestart. Controleer de status met:' 'docker compose -p projectcontrol ps' 'Open daarna http://LAN-IP-VAN-JE-NAS:3080 vanaf je eigen netwerk.' 'Stel eenmalig je koppelingen in. Geen poorten op je router openen.'
