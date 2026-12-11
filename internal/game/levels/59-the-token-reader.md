---
id: 59
title: The Token Reader
concept: Decoding a JWT with encoding/base64
---

# Story

The lab app gives each user a JWT (JSON Web Token): a login pass made of three parts joined by dots, `header.payload.signature`. Anyone can read the first two parts, because they are only Base64 text. Gofi builds a token inspector that flags two well-known problems: `"alg": "none"` (a token with no signature at all) and a token that has already expired.

# Lesson

- `strings.Split(token, ".")` gives the three parts.
- JWT parts use URL-safe Base64 with no `=` padding, so decode them with `base64.RawURLEncoding.DecodeString`.
- Each decoded part is JSON. `exp` is the time the token stops working, in seconds since 1970.

```go
b, _ := base64.RawURLEncoding.DecodeString("eyJhbGciOiJub25lIn0")
fmt.Println(string(b)) // {"alg":"none"}
```

Reading a token is not the same as trusting it: a real server must check the signature too.

# Task

Finish `inspect`. The `header` and `claims` structs are ready.

1. Split the token on `"."`. If there are not 3 parts, return `"not a JWT"`.
2. Decode part 0 with `base64.RawURLEncoding` and unmarshal it into `h`. Do the same for part 1 into `c`. On any error return `"broken token"`.
3. If `h.Alg` is `"none"`, return `c.Sub + ": no signature!"`.
4. If `c.Exp` is less than `now`, return `c.Sub + ": expired"`. Otherwise return `c.Sub + ": looks fine"`.

# Hint

```go
parts := strings.Split(token, ".")
if len(parts) != 3 {
	return "not a JWT"
}
var h header
var c claims
hb, err1 := base64.RawURLEncoding.DecodeString(parts[0])
cb, err2 := base64.RawURLEncoding.DecodeString(parts[1])
if err1 != nil || err2 != nil || json.Unmarshal(hb, &h) != nil || json.Unmarshal(cb, &c) != nil {
	return "broken token"
}
if h.Alg == "none" {
	return c.Sub + ": no signature!"
}
if c.Exp < now {
	return c.Sub + ": expired"
}
return c.Sub + ": looks fine"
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
	Exp int64  `json:"exp"`
}

// "Now" in the lab, in seconds since 1970 (fixed so the output never changes).
const now = 1800000000

func inspect(token string) string {
	// Step 1: split the token into 3 parts
	// Step 2: decode and unmarshal the header and the claims
	// Step 3: flag alg none
	// Step 4: flag an expired token
	_ = base64.RawURLEncoding // you can delete this line
	_ = json.Unmarshal        // and this one
	_ = strings.Split         // and this one
	return "looks fine"
}

func main() {
	tokens := []string{
		"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJnb2ZpIiwiZXhwIjoxOTAwMDAwMDAwfQ.c2lnbmVk",
		"eyJhbGciOiJub25lIn0.eyJzdWIiOiJhZG1pbiIsImV4cCI6MTkwMDAwMDAwMH0.",
		"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJib2x0IiwiZXhwIjoxNzAwMDAwMDAwfQ.c2lnbmVk",
		"hello",
	}
	for _, t := range tokens {
		fmt.Println(inspect(t))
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
	Exp int64  `json:"exp"`
}

// "Now" in the lab, in seconds since 1970 (fixed so the output never changes).
const now = 1800000000

func inspect(token string) string {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return "not a JWT"
	}
	var h header
	var c claims
	hb, err1 := base64.RawURLEncoding.DecodeString(parts[0])
	cb, err2 := base64.RawURLEncoding.DecodeString(parts[1])
	if err1 != nil || err2 != nil || json.Unmarshal(hb, &h) != nil || json.Unmarshal(cb, &c) != nil {
		return "broken token"
	}
	if h.Alg == "none" {
		return c.Sub + ": no signature!"
	}
	if c.Exp < now {
		return c.Sub + ": expired"
	}
	return c.Sub + ": looks fine"
}

func main() {
	tokens := []string{
		"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJnb2ZpIiwiZXhwIjoxOTAwMDAwMDAwfQ.c2lnbmVk",
		"eyJhbGciOiJub25lIn0.eyJzdWIiOiJhZG1pbiIsImV4cCI6MTkwMDAwMDAwMH0.",
		"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJib2x0IiwiZXhwIjoxNzAwMDAwMDAwfQ.c2lnbmVk",
		"hello",
	}
	for _, t := range tokens {
		fmt.Println(inspect(t))
	}
}
```

# Expected

```text
gofi: looks fine
admin: no signature!
bolt: expired
not a JWT
```
