# The page contract

A local page whose items carry discussion threads. The person asks on the page; the agent answers in the thread. The server and the page know nothing about the agent: a harness that can run a shell command can take part. This file is the contract between the page, the scripts and the agent.

## Parts

- **`scripts/review`:** the command line, a bash script. It runs the server in a Docker container, from an image pinned to its digest, and every other command in that container. It needs Docker running and bash; on Windows, Git Bash.
- **`scripts/review.mjs`:** the server and its command line, one file, Node built-ins only. It runs in the container; nothing of it is installed on the machine.
- **`scripts/wake-relay.sh`:** runs the wake command of a review on the machine, outside the container. `review start --wake` starts it and `review stop` ends it.
- **`scripts/review-ui.js`:** the thread interface. The server adds it to the page each time it serves it; a page never includes it itself.
- **The page folder:** holds `index.html`, written by the skill. The server writes its own files next to it.

## An item with a thread

Put `data-review-id` on the element of each item. The thread opens at the end of that element.

```html
<div class="item" id="d-retry-failed-usage-imports" data-review-id="d-retry-failed-usage-imports" data-review-title="Retry failed usage imports">…</div>
```

- **`data-review-id`:** stable across rebuilds of the page, because the thread holds on to it. Letters, digits, `-` and `_`, at most 100 characters. Made from the item's text, never from its place on the page. `review-summary` and the ids that start with it are reserved for the list of changes.
- **`data-review-title`:** optional. The name of the item in its thread and in the questions. Without it, the first heading inside the element, else the id.

A thread whose id is no longer on the page is shown in a box at the end of the page, "Threads on items no longer on the page", where the person can still read it and ask.

## Files in the page folder

- **`index.html`:** the page. A rebuild replaces it; the open page then offers a reload.
- **`threads.json`:** every thread, written only by the server: `{ "<id>": { "item", "status": "open" | "resolved", "messages": [{ "from": "user" | "agent", "text", "at" }] } }`. A thread waits for an answer when it is open and its last message is from the user.
- **`review.json`:** the state of the review, written only by the server: `open`, `finishing` once the person pressed "Finish review", `confirm` once the list of changes is posted, `confirmed` once the person confirmed it, and `closed`. A start after a closed review opens a new round: the state is `open` again and the `review-summary` thread is dropped, since `changes.md` holds it.
- **`events.jsonl`:** one line per event, appended by the server: `{ "type": "question", "thread_id", "item", "text", "at" }`, `{ "type": "finish", "at" }` or `{ "type": "confirm", "at" }`.
- **`server.json`:** the running server: `pid`, `port` inside the container, `token`, and `url`, with the port published on the machine. Readable only by its owner: the token authorizes the command line.
- **`container.id`:** the container of the running server.
- **`wake.pid`:** the process of the wake command helper, while a review started with `--wake` runs.
- **`.last-port`:** the port of the last run. The next start takes it again when it is free, so the link stays the same.
- **`server.log`:** what the server prints, when `review.mjs start` runs it without Docker, e.g. in the tests. In Docker, `docker logs` shows it.
- **`decisions-snapshot.json`:** written by the skill, not the server: the decisions of the last build and its round, the base of the change marks of the next one.
- **`mockup.html` and `assets/`:** written by the skill when the page frames a mockup. The server serves them next to the page, and no other file of the folder.

## Commands

```text
review start <dir> [--wake "<cmd>"]   prints "Review page: <url>"
review watch <dir>
review threads <dir> [--open]
review reply <dir> <thread-id> <text>
review resolve <dir> <thread-id>
review summary <dir> <text>
review close <dir> <text>
review stop <dir>
```

- **`start`:** starts the server in a container, or prints the link of the one that runs for that folder. The container mounts the scripts read-only and the page folder, publishes the port on `127.0.0.1` only, and on Linux runs as the person, so the files of the folder stay theirs. When it cannot start, it prints the cause and the fix: Docker missing or not running, the image not downloaded, a folder Docker Desktop does not share, no free port.
- **`watch`:** prints one JSON line per event: first what still waits, with `"pending": true` (every thread waiting for an answer, a `finish` with no list posted yet, a `confirm` the agent has not closed), then each new event as it comes. It ends with a `server-stopped` line when the server stops.
- **`threads`:** every thread as JSON, or with `--open` only those waiting for an answer.
- **`reply`** and **`resolve`:** the agent's answer, and the close of a thread. A new question in a resolved thread opens it again.
- **`summary`:** posts the list of changes in the `review-summary` thread, at the top of the page, with a "Confirm the list" button. A reply in that thread corrects the list; the agent posts it again.
- **`close`:** posts the last message of the review, with the next step, and closes it: the page takes no more questions.
- **`stop`:** stops the server, a few seconds after a `close`, so the open page shows the last message, then removes its container and ends the wake command helper. The threads stay in the folder; the next start shows them again.

`review.mjs` takes the same commands, without Docker, plus `serve`, which the container runs, and `watch --nul`, which the wake command helper reads.

## The end of a review

The page has a review bar at the top. "Finish review" sends a `finish` event. The agent posts the list of changes with `summary`; the person confirms it with "Confirm the list", a `confirm` event, or replies to correct it. The agent then posts the last message with `close`, and stops the server. The person may also end the review in the session: the agent posts the same list and the same last message.

## How a question reaches the agent

The server never talks to an agent. A harness takes one of three ways.

- **The agent watches the stream.** The harness runs `watch` as a background stream whose lines wake the agent. Claude Code does this with its Monitor tool. A watch that expires is started again: its first lines repeat what still waits, so nothing is lost.
- **A wake command runs.** `start --wake "<cmd>"` runs the command on the machine, through `sh`, for each event, with `REVIEW_DIR`, `REVIEW_EVENT`, `REVIEW_THREAD`, `REVIEW_ITEM` and `REVIEW_TEXT` in its environment. The values are never put into the command text, so a question cannot inject a command. The helper next to the container runs it, so the command can start any program of the machine. On Windows it needs Git Bash, or the harness running in WSL. This is the way for a harness that takes a message from outside, e.g. a Codex session (`codex queue --thread <session> --message "$REVIEW_TEXT"`), or an agent in a terminal multiplexer (`tmux send-keys`).
- **The person asks the agent to answer.** "Answer the threads": the agent runs `threads <dir> --open` and replies to each. It works in every harness and needs nothing else.

Adding a harness means picking one of these ways. Nothing in the server or the page changes.

## Security

The server is reached on `127.0.0.1` only: in its container it listens on every interface, and Docker publishes its port on `127.0.0.1` of the machine and nowhere else. It refuses a `Host` other than localhost on the published port or the port inside, a call without the token, and a call from another origin. The token reaches the page when the server serves it, and the command line through `server.json`. The interface sets every text with `textContent`, never as HTML.
