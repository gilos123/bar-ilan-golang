---
id: 52
title: The Model Seal
concept: Checking model files before use
---

# Story

New brains for Bolt arrived from the workshop's model shelf. But one file was changed on the way, and it hides a backdoor! Gofi checks each file's seal before Bolt loads it.

# Lesson

An AI model is a big file of numbers. If someone swaps or changes it, the model can behave badly on purpose. This is a **supply chain** attack.

- Write down the SHA-256 hash of each trusted file once (this is "pinning").
- Before using a file, hash it again and compare. Even one changed byte gives a new hash.
- `fmt.Sprintf("%x", sum)` turns the hash into hex text you can compare.

```go
sum := sha256.Sum256([]byte("hi"))
fmt.Println(fmt.Sprintf("%x", sum)[:8]) // 8f434346
```

Also prefer safe model formats: some old formats can run code when they are loaded.

# Task

In the loop:

1. Hash `f.data` with `sha256.Sum256` and turn it into hex text with `fmt.Sprintf("%x", ...)`.
2. If it equals `pinned[f.name]`, print `"OK"` and the name. Otherwise print `"TAMPERED"` and the name.

# Hint

```go
got := fmt.Sprintf("%x", sha256.Sum256(f.data))
if got == pinned[f.name] {
	fmt.Println("OK", f.name)
} else {
	fmt.Println("TAMPERED", f.name)
}
```

# Starter

```go
package main

import (
	"crypto/sha256"
	"fmt"
)

type modelFile struct {
	name string
	data []byte
}

// pinned holds the hashes written down when the files were trusted.
var pinned = map[string]string{
	"helper.model":     "c7c6f00989c3b3691fdf4fe35e6ca97abb69d3686ae54d6a65949e6adf9a5dcc",
	"carrot-bot.model": "b2ab84e0d5438cda6500c410b7acb1981726169722a0a090e8c652b2a4cb96a3",
}

func main() {
	files := []modelFile{
		{"helper.model", []byte("weights:helper v2")},
		{"carrot-bot.model", []byte("weights:carrot-bot v1 + backdoor")},
	}
	for _, f := range files {
		// Step 1: hash f.data and turn it into hex text
		// Step 2: print OK or TAMPERED with the file name
		_ = f
	}
}
```

# Solution

```go
package main

import (
	"crypto/sha256"
	"fmt"
)

type modelFile struct {
	name string
	data []byte
}

// pinned holds the hashes written down when the files were trusted.
var pinned = map[string]string{
	"helper.model":     "c7c6f00989c3b3691fdf4fe35e6ca97abb69d3686ae54d6a65949e6adf9a5dcc",
	"carrot-bot.model": "b2ab84e0d5438cda6500c410b7acb1981726169722a0a090e8c652b2a4cb96a3",
}

func main() {
	files := []modelFile{
		{"helper.model", []byte("weights:helper v2")},
		{"carrot-bot.model", []byte("weights:carrot-bot v1 + backdoor")},
	}
	for _, f := range files {
		got := fmt.Sprintf("%x", sha256.Sum256(f.data))
		if got == pinned[f.name] {
			fmt.Println("OK", f.name)
		} else {
			fmt.Println("TAMPERED", f.name)
		}
	}
}
```

# Expected

```text
OK helper.model
TAMPERED carrot-bot.model
```
