# Build from the repo root: docker build -f worker/filer/Dockerfile .
FROM mcr.microsoft.com/playwright:v1.66.1-noble
WORKDIR /app
# Every file outside worker/filer the worker's code imports (test/docker.test.ts checks this list against the imports)
COPY src/renewal.ts src/renewal.ts
COPY src/fieldMask.ts src/fieldMask.ts
COPY src/banking.ts src/banking.ts
COPY src/lateWords.ts src/lateWords.ts
COPY supabase/functions/_shared/public_host.ts supabase/functions/_shared/public_host.ts
COPY supabase/functions/_shared/web/link.ts supabase/functions/_shared/web/link.ts
COPY supabase/functions/_shared/web/open.ts supabase/functions/_shared/web/open.ts
COPY supabase/functions/_shared/web/read.ts supabase/functions/_shared/web/read.ts
COPY supabase/functions/_shared/web/words.ts supabase/functions/_shared/web/words.ts
COPY supabase/functions/browser-step/policy.ts supabase/functions/browser-step/policy.ts
COPY supabase/functions/_shared/agent_inbox.ts supabase/functions/_shared/agent_inbox.ts
COPY supabase/functions/_shared/ai_cost.ts supabase/functions/_shared/ai_cost.ts
COPY supabase/functions/_shared/cache_rates.ts supabase/functions/_shared/cache_rates.ts
COPY supabase/functions/_shared/carry.ts supabase/functions/_shared/carry.ts
COPY supabase/functions/_shared/asks.ts supabase/functions/_shared/asks.ts
COPY supabase/functions/_shared/injection.ts supabase/functions/_shared/injection.ts
COPY supabase/functions/_shared/zdr.ts supabase/functions/_shared/zdr.ts
COPY supabase/functions/file/accounts.ts supabase/functions/file/accounts.ts
COPY supabase/functions/file/captcha.ts supabase/functions/file/captcha.ts
COPY supabase/functions/file/destinations.ts supabase/functions/file/destinations.ts
COPY supabase/functions/file/dest/midatlantic.ts supabase/functions/file/dest/midatlantic.ts
COPY supabase/functions/file/dest/plains.ts supabase/functions/file/dest/plains.ts
COPY supabase/functions/file/dest/west.ts supabase/functions/file/dest/west.ts
COPY supabase/functions/file/dest/midwest.ts supabase/functions/file/dest/midwest.ts
COPY supabase/functions/file/dest/newengland.ts supabase/functions/file/dest/newengland.ts
COPY supabase/functions/file/dest/south.ts supabase/functions/file/dest/south.ts
COPY supabase/functions/file/dest/products.ts supabase/functions/file/dest/products.ts
COPY supabase/functions/file/dest/visas.ts supabase/functions/file/dest/visas.ts
COPY supabase/functions/file/dest/formation.ts supabase/functions/file/dest/formation.ts
# package-lock pins playwright-core to the same version as this image's browsers (1.56.0); keep them in step
COPY worker/filer/package.json worker/filer/package-lock.json worker/filer/
RUN cd worker/filer && npm ci --omit=dev
COPY worker/filer/src worker/filer/src
WORKDIR /app/worker/filer
# Run as the image's unprivileged user, not root: the code and node_modules stay root-owned and read-only to it, and
# each run's files go in its own folder under /tmp (worker/filer/src/run.ts). worker/filer/test/docker.test.ts checks.
USER pwuser
CMD ["npm", "start"]
