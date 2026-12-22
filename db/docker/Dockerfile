# Plain PostgreSQL 16, plus the pgTAP test tool and its runner pg_prove (SCRUM-123).
# pgTAP is only for tests: no migration creates it.
FROM postgres:16
RUN apt-get update \
  && apt-get install -y --no-install-recommends postgresql-16-pgtap libtap-parser-sourcehandler-pgtap-perl \
  && rm -rf /var/lib/apt/lists/*
