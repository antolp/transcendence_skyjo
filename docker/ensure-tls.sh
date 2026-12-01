#!/bin/sh
set -eu
umask 077
dir="${TLS_DIR:-.skyjo/tls}"
mkdir -p "$dir"
if [ -s "$dir/key.pem" ] && [ -s "$dir/cert.pem" ]; then exit 0; fi
if [ -e "$dir/key.pem" ] || [ -e "$dir/cert.pem" ]; then
  echo "TLS configuration requires both cert.pem and key.pem" >&2
  exit 1
fi
tmp=$(mktemp -d "$dir/tls.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj '/CN=localhost' \
  -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1,IP:::1' \
  -keyout "$tmp/key.pem" -out "$tmp/cert.pem"
mv "$tmp/key.pem" "$tmp/cert.pem" "$dir/"
