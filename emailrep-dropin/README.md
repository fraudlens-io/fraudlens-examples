# EmailRep → FraudLens drop-in

```text
Before:  GET https://emailrep.io/{email}
After:   GET https://fraudlens.io/v1/email/{email}
         Header: X-Api-Key: fk_sk_…
```

```bash
export FRAUDLENS_SECRET_KEY=fk_sk_…
bash ../curl/email.sh user@mailinator.com
```

Mailbox-only is fine for disposable mail. For residential-proxy signup fraud, hang collect and use `POST /v1/assess` the same week — see [migrate guide](https://fraudlens.io/blog/migrate-from-emailrep.html).

Do not invent `user_id`. Soft fingerprint alone should not deep-bill; hang so `device_token` sticks.
