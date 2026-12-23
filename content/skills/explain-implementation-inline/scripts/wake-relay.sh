#!/usr/bin/env bash
# explain-implementation-inline: runs the wake command of a review on this machine, for every event of its server in the container.
# Started by `review start <dir> --wake "<cmd>"` and ended by `review stop <dir>`. Not run by hand.
#
#   wake-relay.sh <dir> <container-id>   with the wake command in REVIEW_WAKE
#
# The command gets REVIEW_DIR, REVIEW_EVENT, REVIEW_THREAD, REVIEW_ITEM and REVIEW_TEXT in its environment,
# never in its text, as the server gives them when it runs on the machine itself.
set -u
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL='*'
dir=$1 id=$2
wake=$REVIEW_WAKE
unset REVIEW_WAKE

docker exec "$id" node /app/review.mjs watch /review --nul 2>/dev/null |
  while IFS= read -r -d '' event && IFS= read -r -d '' thread && IFS= read -r -d '' item && IFS= read -r -d '' text; do
    REVIEW_DIR=$dir REVIEW_EVENT=$event REVIEW_THREAD=$thread REVIEW_ITEM=$item REVIEW_TEXT=$text \
      sh -c "$wake" </dev/null >/dev/null 2>&1 &
  done
