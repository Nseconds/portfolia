# n8n workflows

Import any file here into n8n: **Workflows → ⋯ → Import from URL / Import from file**.

| Workflow | What it does |
|---|---|
| [`daily-job-alert.json`](daily-job-alert.json) | Every day at 8:00 IST: (1) calls the [Job-Finder API](https://mhdferos.vercel.app/jobs/) for open job boards, (2) reads the last day's **LinkedIn, Naukri and Indeed job-alert emails** from Gmail, extracts every job ([`parse_alerts.cjs`](parse_alerts.cjs)), scores them with `/api/score`, then emails one ranked list of new strong matches with matched and missing skills. |
| [`waiter-call-alert.json`](waiter-call-alert.json) | Webhook for [Waiter Call Vision](https://github.com/Nseconds/waiter-call-vision): when a camera sees a raised hand or a long wait, staff get an email. Use the webhook's production URL as `--webhook` in `cctv/waiter_call.py`. |

Both need a **Gmail credential** in n8n (Credentials → Gmail OAuth2 → Sign in with Google).
To change the job search, edit the URL in the *Job-Finder API* node (`role`, `location` = any / india / uae / remote, `skills`) and `MIN_SCORE` in the code node.

## LinkedIn, Naukri and Indeed: how they get in (no scraping)
Those sites don't allow bots, but they do send **job-alert emails**. The workflow reads those emails, so you get their jobs scored alongside everything else.
1. Create job alerts on each site (e.g. "AI Engineer", "Machine Learning Engineer", "Data Scientist"; India, UAE, remote; daily).
2. Make the alerts arrive in the Gmail account connected to n8n, either by using that address on the sites or by forwarding them with a Gmail filter.
3. The Gmail search used: `newer_than:1d (from:linkedin.com OR from:naukri.com OR from:indeed.com OR from:indeedmail.com)`.
Alert jobs need an alert score ≥ 60 (70% title fit + 30% skills named in the alert). `parse_alerts.cjs` is unit-tested on sample LinkedIn, Naukri and Indeed formats.
