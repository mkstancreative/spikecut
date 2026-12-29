# syntax=docker/dockerfile:1.7
#
# SpikeCut background services in one image: the clip worker (find moments, render clips, cartoonify, publish),
# the creator monitor and the live recorder. The website and API stay on Vercel.
#
#   docker build -f worker.Dockerfile -t spikecut-worker .
#   docker run --env-file apps/web/.env.local -v spikecut-media:/data spikecut-worker
#
# See docs/deploy-worker.md for hosting, environment variables and sizing.

ARG NODE_VERSION=24
# Same whisper.cpp release as the local Mac setup.
ARG WHISPER_VERSION=v1.9.2

# ── whisper.cpp (CPU build) ─────────────────────────────────────────────────────────────────────────
FROM debian:trixie-slim AS whisper
ARG WHISPER_VERSION
RUN apt-get update \
 && apt-get install -y --no-install-recommends build-essential cmake git ca-certificates \
 && rm -rf /var/lib/apt/lists/*
RUN git clone --depth 1 --branch "${WHISPER_VERSION}" https://github.com/ggml-org/whisper.cpp /src
WORKDIR /src
# GGML_NATIVE=OFF so the binary runs on any server CPU, not just the build machine's. On x86 we still turn on
# AVX2/FMA, which every cloud CPU of the last decade has; on ARM these flags are ignored.
RUN cmake -B build -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DGGML_NATIVE=OFF \
      -DGGML_AVX=ON -DGGML_AVX2=ON -DGGML_FMA=ON -DGGML_F16C=ON \
      -DWHISPER_BUILD_TESTS=OFF -DWHISPER_BUILD_EXAMPLES=ON \
 && cmake --build build --config Release --target whisper-cli -j"$(nproc)" \
 && strip build/bin/whisper-cli

# ── Speech and face models ──────────────────────────────────────────────────────────────────────────
FROM debian:trixie-slim AS models
# large-v3-turbo (547 MB) is what the Mac uses; pass --build-arg WHISPER_MODEL=ggml-base.en.bin (141 MB)
# for a smaller, faster, English-only image.
ARG WHISPER_MODEL=ggml-large-v3-turbo-q5_0.bin
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /models
RUN curl -fsSL --retry 3 -o "${WHISPER_MODEL}" "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/${WHISPER_MODEL}" \
 && curl -fsSL --retry 3 -o ggml-silero-v5.1.2.bin https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v5.1.2.bin \
 && curl -fsSL --retry 3 -o face_detection_yunet_2023mar.onnx https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx

# ── Animate "Light filter" models (DCT-Net 3D, converted once from TensorFlow to ONNX) ─────────────
# Same steps as workers/py/setup_light_filter.sh. TensorFlow only lives in this throwaway stage.
FROM python:3.12-slim AS dctnet
RUN pip install --no-cache-dir "tensorflow==2.18.*" tf2onnx onnx
WORKDIR /out
RUN python - <<'EOF'
import urllib.request
base = "https://modelscope.cn/api/v1/models/damo/cv_unet_person-image-cartoon-3d_compound-models/repo?Revision=master&FilePath="
for name in ("cartoon_bg", "cartoon_h"):
    urllib.request.urlretrieve(base + name + ".pb", f"/tmp/{name}.pb")
EOF
RUN for f in cartoon_bg cartoon_h; do \
      python -I -m tf2onnx.convert --graphdef "/tmp/$f.pb" --inputs input_image:0 --outputs output_image:0 \
        --opset 17 --output "/out/$f.onnx"; \
    done

# ── Runtime ─────────────────────────────────────────────────────────────────────────────────────────
FROM node:${NODE_VERSION}-trixie-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      ffmpeg python3 python3-venv libgomp1 fonts-dejavu-core ca-certificates tini \
 && rm -rf /var/lib/apt/lists/*
# yt-dlp needs a JavaScript runtime to get past YouTube's player checks.
COPY --from=denoland/deno:bin /deno /usr/local/bin/deno

# The code finds its tools relative to the repo root (apps/web/../..), so the image keeps the repo's layout.
WORKDIR /app

# Python: the OpenCV/ONNX scripts plus yt-dlp, which gets the latest release at build time — rebuild to update it.
COPY workers/py/requirements.txt workers/py/requirements.txt
RUN python3 -m venv workers/py/.venv \
 && workers/py/.venv/bin/pip install --no-cache-dir -r workers/py/requirements.txt "yt-dlp[default,curl-cffi]" \
 && ln -s /app/workers/py/.venv/bin/yt-dlp /usr/local/bin/yt-dlp

COPY --from=whisper /src/build/bin/whisper-cli /usr/local/bin/whisper-cli
COPY --from=models /models /app/.models
COPY --from=dctnet /out /app/.models/dctnet/3d

# Node dependencies first, so code changes don't reinstall them.
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/package.json
RUN npm ci -w @spikecut/web --no-audit --no-fund && npm cache clean --force

COPY apps/web apps/web
COPY workers/py/*.py workers/py/
COPY docker/worker-start.mjs /usr/local/bin/spikecut-worker

ENV NODE_ENV=production \
    MEDIA_CACHE_DIR=/data/media \
    CAPTION_FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf \
    SERVICES="worker monitor live"

RUN mkdir -p /data/media && chown -R node:node /data /app/.models
USER node
WORKDIR /app/apps/web
VOLUME ["/data"]
ENTRYPOINT ["/usr/bin/tini", "--", "spikecut-worker"]
