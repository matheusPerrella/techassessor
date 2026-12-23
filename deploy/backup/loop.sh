#!/bin/sh
# Faz um backup ao ligar e depois todo dia na hora BACKUP_HOUR (horário de TZ).
set -eu
H=${BACKUP_HOUR:-3}
/usr/local/bin/backup.sh || true
while true; do
  agora_h=$(date +%H | sed 's/^0//'); agora_m=$(date +%M | sed 's/^0//'); agora_s=$(date +%S | sed 's/^0//')
  espera=$(( ((H - ${agora_h:-0} + 24) % 24) * 3600 - ${agora_m:-0} * 60 - ${agora_s:-0} ))
  [ "$espera" -le 60 ] && espera=$((espera + 86400))
  sleep "$espera"
  /usr/local/bin/backup.sh || true
done
