# Data Pipeline

ETL pipeline for processing and transforming large datasets.

## Architecture

- **Ingestion**: Pulls data from multiple APIs and databases
- **Transformation**: Cleans, normalizes, and enriches raw data
- **Load**: Writes processed data to data warehouse

## Tech Stack

- Python 3.12
- Apache Airflow
- PostgreSQL
- Redis

## Setup

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
docker-compose up -d
```

## Pipeline Jobs

| Job | Schedule | Status |
|-----|----------|--------|
| daily-sync | 0 3 * * * | Active |
| weekly-report | 0 8 * * 1 | Active |
| monthly-archive | 0 2 1 * * | Pending |
