---
id: 69
title: The Discovery Desk
concept: Checking an OIDC discovery document and its JWKS
---

# Story

The lab's login server speaks OpenID Connect (OIDC). Every app that logs in with it first reads one public discovery document, which says where to log in, where to get tokens and where the public keys live. One wrong line weakens every app at once, so Gofi checks it and its key set.

# Lesson

What Gofi checks in the discovery document:

- `issuer` must match the URL exactly, even a trailing `/`. Apps compare it with the `iss` in every token.
- The endpoints should live on the issuer's own host.
- `none` in `id_token_signing_alg_values_supported` means unsigned ID tokens are allowed.
- `token` in `response_types_supported` means the old implicit flow is on: tokens travel in the URL.
- `code_challenge_methods_supported` should include `S256`, the safe kind of PKCE.

In the JWKS, every key needs its own `kid` (key ID), and a public key set must never hold the private part, `d`.

```go
u, _ := url.Parse("http://127.0.0.1:9000/keys")
fmt.Println(u.Host) // 127.0.0.1:9000
```

# Task

Both files are already decoded into `d` and `ks`. Finish `analyze`:

1. If `d.Issuer` is not `expectedIssuer`, print `"issuer mismatch:"` and the issuer.
2. For each name in the endpoint list, parse the URL. If it does not parse or its host is not `iss.Host`, print the name, `"endpoint on another host:"` and the URL.
3. Use `has` to print `"accepts unsigned ID tokens (alg none)"`, `"implicit flow is on"` and `"no PKCE with S256"` when they apply.
4. Loop over the keys. Print `"duplicate kid:"` for a kid you have already seen, then mark it seen. Print `"private key published:"` and the kid when `D` is not empty.
5. For each kid in `tokenKids` that is not in the set, print `"token uses unknown kid:"` and the kid.

# Hint

```go
if d.Issuer != expectedIssuer {
	fmt.Println("issuer mismatch:", d.Issuer)
}
for _, name := range []string{"authorization", "token", "jwks"} {
	u, err := url.Parse(endpoints[name])
	if err != nil || u.Host != iss.Host {
		fmt.Println(name, "endpoint on another host:", endpoints[name])
	}
}
if has(d.SigningAlgs, "none") {
	fmt.Println("accepts unsigned ID tokens (alg none)")
}
if has(d.ResponseTypes, "token") {
	fmt.Println("implicit flow is on")
}
if !has(d.PKCE, "S256") {
	fmt.Println("no PKCE with S256")
}
for _, k := range ks.Keys {
	if kids[k.Kid] {
		fmt.Println("duplicate kid:", k.Kid)
	}
	kids[k.Kid] = true
	if k.D != "" {
		fmt.Println("private key published:", k.Kid)
	}
}
for _, kid := range tokenKids {
	if !kids[kid] {
		fmt.Println("token uses unknown kid:", kid)
	}
}
```

# Starter

```go
package main

import (
	"encoding/json"
	"fmt"
	"net/url"
)

type discovery struct {
	Issuer        string   `json:"issuer"`
	Authorization string   `json:"authorization_endpoint"`
	Token         string   `json:"token_endpoint"`
	JWKS          string   `json:"jwks_uri"`
	SigningAlgs   []string `json:"id_token_signing_alg_values_supported"`
	ResponseTypes []string `json:"response_types_supported"`
	PKCE          []string `json:"code_challenge_methods_supported"`
}

type key struct {
	Kid string `json:"kid"`
	Kty string `json:"kty"`
	D   string `json:"d"` // only private keys have "d"
}

type keySet struct {
	Keys []key `json:"keys"`
}

func has(list []string, want string) bool {
	for _, s := range list {
		if s == want {
			return true
		}
	}
	return false
}

func analyze(expectedIssuer, discoJSON, jwksJSON string, tokenKids []string) {
	var d discovery
	var ks keySet
	if json.Unmarshal([]byte(discoJSON), &d) != nil || json.Unmarshal([]byte(jwksJSON), &ks) != nil {
		fmt.Println("broken document")
		return
	}
	// Step 1: compare the issuer
	iss, _ := url.Parse(expectedIssuer)
	endpoints := map[string]string{"authorization": d.Authorization, "token": d.Token, "jwks": d.JWKS}
	// Step 2: check each endpoint's host
	// Step 3: check algorithms, implicit flow and PKCE
	kids := map[string]bool{}
	// Step 4: check the keys
	// Step 5: check the kids that tokens use
	_, _, _ = iss, endpoints, kids // you can delete this line
	fmt.Println("checked", len(ks.Keys), "keys")
}

func main() {
	disco := `{
		"issuer": "http://127.0.0.1:8081/realms/lab/",
		"authorization_endpoint": "http://127.0.0.1:8081/realms/lab/auth",
		"token_endpoint": "http://127.0.0.1:8081/realms/lab/token",
		"jwks_uri": "http://127.0.0.1:9000/keys",
		"id_token_signing_alg_values_supported": ["RS256", "none"],
		"response_types_supported": ["code", "token"],
		"code_challenge_methods_supported": ["plain"]
	}`
	jwks := `{"keys": [
		{"kid": "lab-1", "kty": "RSA"},
		{"kid": "lab-2", "kty": "EC", "d": "FAKE-PRIVATE-PART"},
		{"kid": "lab-1", "kty": "RSA"}
	]}`
	analyze("http://127.0.0.1:8081/realms/lab", disco, jwks, []string{"lab-1", "old-2023"})
}
```

# Solution

```go
package main

import (
	"encoding/json"
	"fmt"
	"net/url"
)

type discovery struct {
	Issuer        string   `json:"issuer"`
	Authorization string   `json:"authorization_endpoint"`
	Token         string   `json:"token_endpoint"`
	JWKS          string   `json:"jwks_uri"`
	SigningAlgs   []string `json:"id_token_signing_alg_values_supported"`
	ResponseTypes []string `json:"response_types_supported"`
	PKCE          []string `json:"code_challenge_methods_supported"`
}

type key struct {
	Kid string `json:"kid"`
	Kty string `json:"kty"`
	D   string `json:"d"` // only private keys have "d"
}

type keySet struct {
	Keys []key `json:"keys"`
}

func has(list []string, want string) bool {
	for _, s := range list {
		if s == want {
			return true
		}
	}
	return false
}

func analyze(expectedIssuer, discoJSON, jwksJSON string, tokenKids []string) {
	var d discovery
	var ks keySet
	if json.Unmarshal([]byte(discoJSON), &d) != nil || json.Unmarshal([]byte(jwksJSON), &ks) != nil {
		fmt.Println("broken document")
		return
	}
	iss, _ := url.Parse(expectedIssuer)
	endpoints := map[string]string{"authorization": d.Authorization, "token": d.Token, "jwks": d.JWKS}
	kids := map[string]bool{}
	if d.Issuer != expectedIssuer {
		fmt.Println("issuer mismatch:", d.Issuer)
	}
	for _, name := range []string{"authorization", "token", "jwks"} {
		u, err := url.Parse(endpoints[name])
		if err != nil || u.Host != iss.Host {
			fmt.Println(name, "endpoint on another host:", endpoints[name])
		}
	}
	if has(d.SigningAlgs, "none") {
		fmt.Println("accepts unsigned ID tokens (alg none)")
	}
	if has(d.ResponseTypes, "token") {
		fmt.Println("implicit flow is on")
	}
	if !has(d.PKCE, "S256") {
		fmt.Println("no PKCE with S256")
	}
	for _, k := range ks.Keys {
		if kids[k.Kid] {
			fmt.Println("duplicate kid:", k.Kid)
		}
		kids[k.Kid] = true
		if k.D != "" {
			fmt.Println("private key published:", k.Kid)
		}
	}
	for _, kid := range tokenKids {
		if !kids[kid] {
			fmt.Println("token uses unknown kid:", kid)
		}
	}
	fmt.Println("checked", len(ks.Keys), "keys")
}

func main() {
	disco := `{
		"issuer": "http://127.0.0.1:8081/realms/lab/",
		"authorization_endpoint": "http://127.0.0.1:8081/realms/lab/auth",
		"token_endpoint": "http://127.0.0.1:8081/realms/lab/token",
		"jwks_uri": "http://127.0.0.1:9000/keys",
		"id_token_signing_alg_values_supported": ["RS256", "none"],
		"response_types_supported": ["code", "token"],
		"code_challenge_methods_supported": ["plain"]
	}`
	jwks := `{"keys": [
		{"kid": "lab-1", "kty": "RSA"},
		{"kid": "lab-2", "kty": "EC", "d": "FAKE-PRIVATE-PART"},
		{"kid": "lab-1", "kty": "RSA"}
	]}`
	analyze("http://127.0.0.1:8081/realms/lab", disco, jwks, []string{"lab-1", "old-2023"})
}
```

# Expected

```text
issuer mismatch: http://127.0.0.1:8081/realms/lab/
jwks endpoint on another host: http://127.0.0.1:9000/keys
accepts unsigned ID tokens (alg none)
implicit flow is on
no PKCE with S256
private key published: lab-2
duplicate kid: lab-1
token uses unknown kid: old-2023
checked 3 keys
```
