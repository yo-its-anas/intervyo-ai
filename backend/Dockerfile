# IntervyoAI Backend Dockerfile
# Optimized for HuggingFace Spaces deployment

FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    TRANSFORMERS_CACHE=/app/.cache \
    HF_HOME=/app/.cache \
    TORCH_HOME=/app/.cache

# Create non-root user for HF Spaces
RUN useradd -m -u 1000 user

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    git \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Create cache and temp directories
RUN mkdir -p /app/.cache /tmp/intervyo && \
    chown -R user:user /app /tmp/intervyo

# Switch to non-root user
USER user

# Download Whisper model during build for faster startup
RUN python -c "import whisper; whisper.load_model('small')" || true

# Copy application code
COPY --chown=user:user . .

# Expose port (HF Spaces uses 7860)
EXPOSE 7860

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=3 \
    CMD curl -f http://localhost:7860/api/health || exit 1

# Run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]
