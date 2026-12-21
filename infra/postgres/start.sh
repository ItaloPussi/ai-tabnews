#!/bin/sh
set -eu

tls=/var/lib/postgresql/tls
install -d -m 700 -o postgres "$tls"

# Keep the same certificate across container replacements and renew it a week before expiry.
if [ ! -s "$tls/server.key" ] || ! openssl x509 -in "$tls/server.crt" -checkend 604800 -noout >/dev/null 2>&1; then
  gosu postgres openssl req -x509 -newkey rsa:2048 -noenc -days 365 \
    -subj "/CN=localhost" \
    -addext "subjectAltName=DNS:localhost,DNS:postgres,IP:127.0.0.1" \
    -addext "basicConstraints=critical,CA:FALSE" \
    -keyout "$tls/server.key" -out "$tls/server.crt"
fi
install -m 644 "$tls/server.crt" /certs/server.crt

exec docker-entrypoint.sh postgres \
  -c ssl=on \
  -c ssl_cert_file="$tls/server.crt" \
  -c ssl_key_file="$tls/server.key" \
  -c hba_file=/etc/tabnews/pg_hba.conf
