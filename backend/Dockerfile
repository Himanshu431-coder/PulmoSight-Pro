FROM python:3.13-slim

# System dependencies for OpenCV
# (libgl1 — new Debian removed the old libgl1-mesa-glx package)
RUN apt-get update && apt-get install -y \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python dependencies first (better Docker layer caching)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code + model
COPY . .

RUN mkdir -p temp

# ── Container optimizations (critical for 512MB free tier) ──
ENV TF_CPP_MIN_LOG_LEVEL=2
# Flush Python prints instantly → errors become visible in Render logs
ENV PYTHONUNBUFFERED=1
# Cap glibc memory arenas → typically saves 50-150MB with TensorFlow
ENV MALLOC_ARENA_MAX=2
# 0.1 CPU quota: 1 thread does the same work, with less memory and zero thrashing
ENV TF_NUM_INTRAOP_THREADS=1
ENV TF_NUM_INTEROP_THREADS=1
# Prevent h5py file-locking failures inside containers
ENV HDF5_USE_FILE_LOCKING=FALSE

# Render injects PORT (default 10000) — bind to it, with fallback
EXPOSE 10000

# timeout 300: model load + TTA + Grad-CAM are slow on 0.1 CPU — don't let
# gunicorn murder its own worker mid-analysis
CMD ["sh", "-c", "gunicorn --timeout 300 -w 1 -b 0.0.0.0:${PORT:-10000} app:app"]