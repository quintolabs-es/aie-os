#!/usr/bin/env bash
# Tests of the wrapper `review`, with Docker running: bash test-review.sh
# Run them from a folder Docker Desktop shares, e.g. under your home folder: they make their page folder there.
set -u
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
R() { bash "$HERE/review" "$@"; }
DIR=$(mktemp -d "$PWD/.explain-implementation-test-XXXXXX")
trap 'R stop "$DIR" >/dev/null 2>&1; rm -rf "$DIR"' EXIT
FAILED=0
check() { if [ "$2" = "$3" ]; then echo "ok - $1"; else echo "not ok - $1: got [$2], wanted [$3]"; FAILED=1; fi; }

printf '%s' '<!DOCTYPE html><html><body><main><div data-review-id="d-one" data-review-title="One"><h3>One</h3></div></main></body></html>' >"$DIR/index.html"

link=$(R start "$DIR" --wake 'printf "%s|%s|%s|%s\n" "$REVIEW_EVENT" "$REVIEW_THREAD" "$REVIEW_TEXT" "$REVIEW_DIR" >>"$REVIEW_DIR/wake.log"')
case $link in "Review page: http://127.0.0.1:"*/) check 'start prints the link' ok ok ;; *) check 'start prints the link' "$link" 'Review page: http://127.0.0.1:<port>/' ;; esac
check 'a second start gives the same link' "$(R start "$DIR")" "$link"
url=${link#Review page: }
token=$(curl -s "$url" | sed -n 's/.*REVIEW_TOKEN="\([^"]*\)".*/\1/p')
check 'the page carries the token' "${#token}" 36
check 'a foreign host is refused' "$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: evil.example' "$url")" 403

text='quote " and $(touch injected) stay text'
curl -s -o /dev/null -X POST -H "x-review-token: $token" -H "origin: ${url%/}" -H 'content-type: application/json' \
  --data "{\"thread_id\":\"d-one\",\"item\":\"One\",\"text\":\"quote \\\" and \$(touch injected) stay text\"}" "${url}ask"
for _ in $(seq 1 30); do [ -s "$DIR/wake.log" ] && break; sleep 0.1; done
check 'the wake command runs on this machine with the values in its environment' "$(cat "$DIR/wake.log" 2>/dev/null)" "question|d-one|$text|$DIR"
check 'nothing of the text ran' "$(ls "$DIR" | grep -c injected)" 0

check 'reply reaches the server in the container' "$(R reply "$DIR" d-one 'An answer.')" ok
check 'threads --open is empty once answered' "$(R threads "$DIR" --open | tr -d ' \n')" '{}'

R watch "$DIR" >"$DIR/watch.out" 2>&1 &
sleep 2
check 'stop ends the server' "$(R stop "$DIR")" stopped
wait
check 'the watch ends with server-stopped' "$(tail -1 "$DIR/watch.out")" "{\"type\":\"server-stopped\",\"dir\":\"$DIR\"}"
check 'no container is left' "$(docker ps -aq --filter "label=explain-implementation-inline=$DIR" | wc -l | tr -d ' ')" 0
check 'no wake helper is left' "$(pgrep -f "wake-relay.sh $DIR" | wc -l | tr -d ' ')" 0
check 'review stop again says so' "$(R stop "$DIR")" 'not running'
check 'a command without a server says how to start it' "$(R threads "$DIR" 2>&1)" "The review server of $DIR is not running. Start it with: review start $DIR"

exit $FAILED
