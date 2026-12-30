# Deploying the worker

The website and API run on Vercel. Everything that does heavy or long-running work runs from one Docker image,
[`worker.Dockerfile`](../worker.Dockerfile), on a server of your own:

| Service | What it does | Code |
|---|---|---|
| `worker` | Finds moments, renders clips, cartoonifies, posts scheduled clips | `apps/web/server/worker/` |
| `monitor` | Checks every creator for new videos and live streams every minute | `apps/web/server/monitor.ts` |
| `live` | Records live streams and finds moments while they happen | `apps/web/server/live/` |

The image contains Node 24, ffmpeg, yt-dlp (with Deno for YouTube), whisper.cpp, the speech models
(large-v3-turbo + Silero VAD), the face model and the Light filter models. All three services start by default;
set `SERVICES` to run fewer (e.g. `SERVICES=worker`).

## Before you deploy: run only one worker

When the worker starts, it puts every job marked "running" back in the queue, because it assumes those were
interrupted. Two workers would take each other's jobs. Once the server worker is live, stop running
`npm run dev` on your Mac and use this instead, which runs only the website and API:

```bash
npm run dev:app
```

## Environment variables

Set these on the host. The values are the same as in `apps/web/.env.local`.

**Required**

| Variable | Notes |
|---|---|
| `SUPABASE_URL` | Your project URL (or keep the name `VITE_SUPABASE_URL`) |
| `SUPABASE_SECRET_KEY` | Service-role / secret key |
| `TOKEN_ENCRYPTION_KEY` | **Must match Vercel exactly**, or connected social accounts can't be read |

**For each feature you use**

| Variable | Feature |
|---|---|
| `YOUTUBE_API_KEY`, `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` | Creator checks |
| `ANTHROPIC_API_KEY` (optional `CLIP_AI_MODEL`) | Claude picks the moments (otherwise a simpler heuristic is used) |
| `FAL_KEY` | AI cartoon styles |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Posting to YouTube |
| `META_APP_ID`, `META_APP_SECRET`, `META_GRAPH_VERSION`, `META_LOGIN_CONFIG_ID` | Posting to Instagram / Facebook, Instagram creators |
| `INSTAGRAM_LOOKUP_ACCOUNT` | The @username of SpikeCut's own Instagram professional account, used to watch Instagram creators for workspaces that haven't connected one |
| `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET` | Posting to TikTok |
| `YTDLP_COOKIES_B64` | Only if YouTube blocks the server ("confirm you're not a bot"), see below |

**Optional tuning:** `SERVICES`, `MONITOR_INTERVAL_SECONDS` (default 60), `LIVE_ANALYZE_SECONDS` (default 120),
`MAX_ANALYZE_SECONDS` (default 3 hours).

`YTDLP_COOKIES_FROM_BROWSER` is ignored on the server, since there's no browser to read.

### YouTube cookies

Server IP addresses sometimes get "Sign in to confirm you're not a bot" from YouTube. To fix it, export
`cookies.txt` for youtube.com from a browser signed in to a **spare** Google account (with an extension such as
"Get cookies.txt LOCALLY"), then base64 it and set the output as `YTDLP_COOKIES_B64`:

```bash
base64 -i cookies.txt | tr -d '\n'
```

## Sizing

Transcription and the Light filter run on the CPU. Use at least **4 vCPUs and 8 GB of RAM**, with 20 GB or more
of disk for the image and downloaded videos. Expect transcription and the Light filter to be slower than on an
Apple Silicon Mac. More cores make both faster.

The image is about 3 GB, most of it the speech model. To build a smaller, English-only image, add
`--build-arg WHISPER_MODEL=ggml-base.en.bin` (141 MB instead of 547 MB).

## Option A: Railway

1. Push the repo to GitHub, then in Railway choose **New project → Deploy from GitHub repo**.
2. Under **Variables**, add `RAILWAY_DOCKERFILE_PATH=worker.Dockerfile` plus the variables above.
3. Under **Settings → Volumes**, add a volume mounted at `/data`.
4. Leave networking off: the worker doesn't take incoming requests.
5. Deploy. The logs should show `[worker] … ready`, `[monitor] watching every 60s` and `[live] ready`.

The first build takes a while (compiling whisper.cpp and converting the Light filter models). Later builds reuse
those steps unless they change.

## Option B: any Linux server (Hetzner, DigitalOcean, …)

On a fresh Ubuntu or Debian server with Docker installed:

```bash
git clone https://github.com/<you>/spikecut.git && cd spikecut
docker build -f worker.Dockerfile -t spikecut-worker .
```

Put the variables in a file such as `/root/spikecut-worker.env` (one `NAME=value` per line, no quotes), then:

```bash
docker run -d --name spikecut-worker --restart unless-stopped \
  --env-file /root/spikecut-worker.env -v spikecut-media:/data spikecut-worker
```

Logs: `docker logs -f spikecut-worker`. To update: `git pull`, build again, then
`docker rm -f spikecut-worker` and run the same `docker run` command.

## Updating yt-dlp

TikTok, Instagram and YouTube change often, and yt-dlp releases fixes every few weeks. The image installs the
latest yt-dlp when it's built, so rebuild and redeploy every month or so, or whenever downloads start failing.
On Railway, use **Redeploy** with the build cache cleared.
