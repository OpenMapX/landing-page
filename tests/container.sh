#!/bin/sh
set -eu

docker compose config --quiet
image="openmapx-landing-check:$$"
container=''
cleanup() {
  # Wait for removal before deleting the image. Auto-removal can outlive docker stop.
  if [ -n "$container" ]; then docker rm --force "$container" >/dev/null; fi
  docker image rm "$image" >/dev/null
}
docker build --quiet -t "$image" .
trap cleanup EXIT
docker run --rm "$image" nginx -t
container=$(docker run -d -p 127.0.0.1::80 "$image")
base="http://$(docker port "$container" 80/tcp)"
curl --retry 5 --retry-connrefused -fsS "$base/" -o /dev/null

check_response() {
  actual=$(curl -sS -o /dev/null -w '%{http_code} %{content_type}' "$base$1")
  if [ "$actual" != "$2" ]; then
    echo "$1 returned $actual, expected $2" >&2
    exit 1
  fi
}
for path in / /features /features/ /self-hosting /community /download /roadmap /blog \
  /blog/hello-openmapx /privacy-policy /imprint /terms /trademark; do
  check_response "$path" '200 text/html'
done
check_response /blog/atom.xml '200 application/atom+xml'
check_response /blog/feed.xml '200 application/rss+xml'
check_response /blog/feed.json '200 application/json'
check_response /art/cycle.webp '200 image/webp'
check_response /art/city.webp '200 image/webp'
check_response /art/city-mobile.webp '200 image/webp'
check_response /img/social-preview.png '200 image/png'
check_response /favicon.ico '200 image/x-icon'
check_response /icon-512.png '200 image/png'
check_response /robots.txt '200 text/plain'
check_response /.well-known/security.txt '200 text/plain'
for path in /404.html /unknown /missing.css /_astro/missing.js /.env; do
  check_response "$path" '404 text/html'
done
curl -sS "$base/unknown" | grep -q 'Page not found'
for path in /milestones /milestones/; do
  test "$(curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' "$base$path?test=1")" = "307 $base/roadmap?test=1"
done
font=$(docker exec "$container" sh -c 'basename /srv/site/_astro/*.woff2')
curl -fsSI "$base/_astro/$font" | grep -qi 'cache-control: public, max-age=31536000, immutable'
docker exec "$container" wget -q -O /dev/null http://127.0.0.1:80/
echo 'Static image checks passed.'
