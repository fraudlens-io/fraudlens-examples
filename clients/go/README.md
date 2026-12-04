# Go client (thin)

```go
import fl "github.com/fraudlens-io/fraudlens-examples/clients/go"

c := fl.New(os.Getenv("FRAUDLENS_SECRET_KEY"), "https://fraudlens.io")
out, err := c.Assess(map[string]any{
  "email": "user@example.com",
  "session_id": "ses_…",
  "user_id": "merchant-user-1",
  "context": map[string]any{"flow": "signup"},
}, "idem-1")
```

Package name in file is still `frod` for drop-in familiarity — import path is this folder until a dedicated `fraudlens-go` repo exists.
