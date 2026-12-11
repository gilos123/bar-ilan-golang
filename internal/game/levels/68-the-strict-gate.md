---
id: 68
title: The Strict Gate
concept: Strict JWT checks: alg allowlist, iss, aud, exp and nbf
---

# Story

In level 59 Gofi read tokens. Reading is the easy half: the lab API also has to decide which tokens to trust. A careless check accepts a token signed with a different algorithm, a token made for another app, or one from a different login server. Gofi writes the strict gate: every rule must pass, and the answer lists every rule that failed.

# Lesson

A strict JWT check looks at these claims:

- `alg` (in the header) must be on your own allowlist. Never let the token choose: an attacker can switch `RS256` to `HS256` or `none`.
- `iss` (issuer) must be your login server.
- `aud` (audience) must name your API. It can be one string or a list.
- `exp` (expires) must be there and in the future. `nbf` (not before) must not be in the future.
- Clocks on two servers differ a little, so allow a small `leeway` of a minute.

A type switch handles `aud` being either kind. JSON lists come out of `any` as `[]any`:

```go
var aud any = []any{"web", "notes-api"}
switch a := aud.(type) {
case string:
	fmt.Println("one:", a)
case []any:
	fmt.Println("list of", len(a)) // list of 2
}
```

This level skips the signature itself, because that needs a key. A real API checks it too, for example with `golang-jwt` and `jwt.WithValidMethods`.

# Task

`decode` and the token list are ready. Finish `audOK` and `validate`:

1. If `h.Alg` is not in `allowedAlgs`, add `"alg " + h.Alg + " not allowed"` to `reasons`.
2. If `c.Iss` is not `issuer`, add `"wrong issuer"`.
3. Finish `audOK` with a type switch: a `string` must equal `audience`, and a `[]any` must contain it. In `validate`, add `"not for " + audience` when `audOK` says no.
4. If `c.Exp` is `0`, add `"no exp"`. Otherwise, if `now` is past `c.Exp + leeway`, add `"expired"`.
5. If `c.Nbf` is after `now + leeway`, add `"not valid yet"`.
6. Return `c.Sub + ": accepted"` if there are no reasons, else `c.Sub + ": rejected, "` and the reasons joined with `", "`.

# Hint

```go
// Step 3, in audOK:
switch a := aud.(type) {
case string:
	return a == audience
case []any:
	for _, x := range a {
		if x == audience {
			return true
		}
	}
}
return false

// Steps 1-6, in validate:
reasons := []string{}
if !allowedAlgs[h.Alg] {
	reasons = append(reasons, "alg "+h.Alg+" not allowed")
}
if c.Iss != issuer {
	reasons = append(reasons, "wrong issuer")
}
if !audOK(c.Aud) {
	reasons = append(reasons, "not for "+audience)
}
if c.Exp == 0 {
	reasons = append(reasons, "no exp")
} else if now > c.Exp+leeway {
	reasons = append(reasons, "expired")
}
if c.Nbf > now+leeway {
	reasons = append(reasons, "not valid yet")
}
if len(reasons) == 0 {
	return c.Sub + ": accepted"
}
return c.Sub + ": rejected, " + strings.Join(reasons, ", ")
```

# Starter

```go
package main

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"strings"
)

type header struct {
	Alg string `json:"alg"`
}

type claims struct {
	Sub string `json:"sub"`
	Iss string `json:"iss"`
	Aud any    `json:"aud"` // one string, or a list of strings
	Exp int64  `json:"exp"`
	Nbf int64  `json:"nbf"`
}

const (
	issuer   = "http://127.0.0.1:8081/realms/lab"
	audience = "notes-api"
	now      = 1700000000
	leeway   = 60 // seconds of clock difference we forgive
)

var allowedAlgs = map[string]bool{"RS256": true}

// token builds a lab token from two JSON strings. The signature is a stand-in.
func token(h, c string) string {
	enc := base64.RawURLEncoding.EncodeToString
	return enc([]byte(h)) + "." + enc([]byte(c)) + ".sig"
}

func decode(part string, v any) error {
	b, err := base64.RawURLEncoding.DecodeString(part)
	if err != nil {
		return err
	}
	return json.Unmarshal(b, v)
}

func audOK(aud any) bool {
	// Step 3: accept one string or a list that names the audience
	return false
}

func validate(tok string) string {
	parts := strings.Split(tok, ".")
	var h header
	var c claims
	if len(parts) != 3 || decode(parts[0], &h) != nil || decode(parts[1], &c) != nil {
		return "rejected: not a JWT"
	}
	// Step 1: check the algorithm against the allowlist
	// Step 2: check the issuer
	// Step 3: check the audience with audOK
	// Step 4: check exp
	// Step 5: check nbf
	// Step 6: build the answer
	return c.Sub + ": accepted"
}

func main() {
	rs := `{"alg":"RS256","kid":"lab-1"}`
	tokens := []string{
		token(rs, `{"sub":"gofi","iss":"http://127.0.0.1:8081/realms/lab","aud":"notes-api","exp":1700000300}`),
		token(rs, `{"sub":"bolt","iss":"http://127.0.0.1:8081/realms/lab","aud":["web","notes-api"],"exp":1699999990}`),
		token(rs, `{"sub":"kim","iss":"http://127.0.0.1:8081/realms/lab","aud":"notes-api","exp":1699990000}`),
		token(`{"alg":"HS256"}`, `{"sub":"mallory","iss":"http://127.0.0.1:8081/realms/lab","aud":"notes-api","exp":1700000300}`),
		token(rs, `{"sub":"ada","iss":"http://127.0.0.1:9999/realms/other","aud":"billing","exp":1700000300}`),
		token(rs, `{"sub":"eve","iss":"http://127.0.0.1:8081/realms/lab","aud":"notes-api","nbf":1700003600}`),
		"not-a-token",
	}
	for _, t := range tokens {
		fmt.Println(validate(t))
	}
}
```

# Solution

```go
package main

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"strings"
)

type header struct {
	Alg string `json:"alg"`
}

type claims struct {
	Sub string `json:"sub"`
	Iss string `json:"iss"`
	Aud any    `json:"aud"` // one string, or a list of strings
	Exp int64  `json:"exp"`
	Nbf int64  `json:"nbf"`
}

const (
	issuer   = "http://127.0.0.1:8081/realms/lab"
	audience = "notes-api"
	now      = 1700000000
	leeway   = 60 // seconds of clock difference we forgive
)

var allowedAlgs = map[string]bool{"RS256": true}

// token builds a lab token from two JSON strings. The signature is a stand-in.
func token(h, c string) string {
	enc := base64.RawURLEncoding.EncodeToString
	return enc([]byte(h)) + "." + enc([]byte(c)) + ".sig"
}

func decode(part string, v any) error {
	b, err := base64.RawURLEncoding.DecodeString(part)
	if err != nil {
		return err
	}
	return json.Unmarshal(b, v)
}

func audOK(aud any) bool {
	switch a := aud.(type) {
	case string:
		return a == audience
	case []any:
		for _, x := range a {
			if x == audience {
				return true
			}
		}
	}
	return false
}

func validate(tok string) string {
	parts := strings.Split(tok, ".")
	var h header
	var c claims
	if len(parts) != 3 || decode(parts[0], &h) != nil || decode(parts[1], &c) != nil {
		return "rejected: not a JWT"
	}
	reasons := []string{}
	if !allowedAlgs[h.Alg] {
		reasons = append(reasons, "alg "+h.Alg+" not allowed")
	}
	if c.Iss != issuer {
		reasons = append(reasons, "wrong issuer")
	}
	if !audOK(c.Aud) {
		reasons = append(reasons, "not for "+audience)
	}
	if c.Exp == 0 {
		reasons = append(reasons, "no exp")
	} else if now > c.Exp+leeway {
		reasons = append(reasons, "expired")
	}
	if c.Nbf > now+leeway {
		reasons = append(reasons, "not valid yet")
	}
	if len(reasons) == 0 {
		return c.Sub + ": accepted"
	}
	return c.Sub + ": rejected, " + strings.Join(reasons, ", ")
}

func main() {
	rs := `{"alg":"RS256","kid":"lab-1"}`
	tokens := []string{
		token(rs, `{"sub":"gofi","iss":"http://127.0.0.1:8081/realms/lab","aud":"notes-api","exp":1700000300}`),
		token(rs, `{"sub":"bolt","iss":"http://127.0.0.1:8081/realms/lab","aud":["web","notes-api"],"exp":1699999990}`),
		token(rs, `{"sub":"kim","iss":"http://127.0.0.1:8081/realms/lab","aud":"notes-api","exp":1699990000}`),
		token(`{"alg":"HS256"}`, `{"sub":"mallory","iss":"http://127.0.0.1:8081/realms/lab","aud":"notes-api","exp":1700000300}`),
		token(rs, `{"sub":"ada","iss":"http://127.0.0.1:9999/realms/other","aud":"billing","exp":1700000300}`),
		token(rs, `{"sub":"eve","iss":"http://127.0.0.1:8081/realms/lab","aud":"notes-api","nbf":1700003600}`),
		"not-a-token",
	}
	for _, t := range tokens {
		fmt.Println(validate(t))
	}
}
```

# Expected

```text
gofi: accepted
bolt: accepted
kim: rejected, expired
mallory: rejected, alg HS256 not allowed
ada: rejected, wrong issuer, not for notes-api
eve: rejected, no exp, not valid yet
rejected: not a JWT
```
