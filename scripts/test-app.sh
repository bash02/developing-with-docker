#!/usr/bin/env bash
set -euo pipefail

cleanup() {
  docker compose down -v --remove-orphans >/dev/null 2>&1 || true
}
trap cleanup EXIT

cleanup
docker compose up -d --build mongodb my-app

for attempt in $(seq 1 30); do
  if curl --fail --silent http://localhost:4000/ >/dev/null; then
    break
  fi
  if [[ "${attempt}" == "30" ]]; then
    docker compose logs
    exit 1
  fi
  sleep 2
done

curl --fail --silent \
  -H 'Content-Type: application/json' \
  -d '{"name":"Automated Test User","email":"test@example.com","interests":"Docker testing"}' \
  http://localhost:4000/update-profile >/tmp/update-profile.json

profile=$(curl --fail --silent http://localhost:4000/get-profile)

node -e '
const fs = require("fs");
const profile = JSON.parse(process.argv[1]);
if (profile.name !== "Automated Test User" ||
    profile.email !== "test@example.com" ||
    profile.interests !== "Docker testing" ||
    profile.userid !== 1) {
  console.error("Unexpected profile:", profile);
  process.exit(1);
}
' "${profile}"

curl --fail --silent http://localhost:4000/profile-picture >/dev/null
printf 'Application, profile update, MongoDB persistence, and image route tests passed.\n'
