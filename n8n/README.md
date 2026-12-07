# n8n workflows

Import any file here into n8n: **Workflows → ⋯ → Import from URL / Import from file**.

| Workflow | What it does |
|---|---|
| [`daily-job-alert.json`](daily-job-alert.json) | Every day at 8:00 IST, calls the [Job-Finder API](https://mhdferos.vercel.app/jobs/), keeps fresh jobs with a fit score ≥ 55 that weren't sent before, and emails a ranked list with matched and missing skills. |
| [`waiter-call-alert.json`](waiter-call-alert.json) | Webhook for [Waiter Call Vision](https://github.com/Nseconds/waiter-call-vision): when a camera sees a raised hand or a long wait, staff get an email. Use the webhook's production URL as `--webhook` in `cctv/waiter_call.py`. |

Both need a **Gmail credential** in n8n (Credentials → Gmail OAuth2 → Sign in with Google).
To change the job search, edit the URL in the *Job-Finder API* node (`role`, `location` = any / india / uae / remote, `skills`) and `MIN_SCORE` in the code node.
