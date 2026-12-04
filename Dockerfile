FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PILOU_MCP_TOKEN_FILE=/var/lib/pilouterie/.mcp-token \
    PILOUTERIE_HOST=0.0.0.0 \
    PILOUTERIE_PORT=47683

WORKDIR /app

RUN groupadd --system --gid 10001 pilouterie \
    && useradd --system --uid 10001 --gid pilouterie \
       --home-dir /app --shell /usr/sbin/nologin pilouterie \
    && install -d -m 0700 -o pilouterie -g pilouterie /var/lib/pilouterie

COPY --chown=pilouterie:pilouterie index.html ./
COPY --chown=pilouterie:pilouterie src ./src
COPY --chown=pilouterie:pilouterie assets ./assets
COPY --chown=pilouterie:pilouterie server ./server

USER pilouterie

EXPOSE 47683

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:47683/skate', timeout=2).read(1)"]

CMD ["python", "server/launch.py", "--serve-only"]
