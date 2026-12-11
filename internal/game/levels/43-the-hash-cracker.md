---
id: 43
title: The Hash Cracker
concept: SHA-256 hashes
---

# Story

A practice challenge at the Citadel hands Gofi three password hashes. The prize: recover the passwords with a wordlist of common ones, then see how a ready-made table makes it even faster.

# Lesson

A hash turns text into a fixed fingerprint.

- The same text always gives the same hash, but you can't turn a hash back.
- So crackers guess: hash every word in a wordlist and compare.
- This is why short, common passwords fall fast, and why real systems use slow hashes such as bcrypt.

- A table from hash to word, made once, cracks any unsalted hash with one lookup. A random salt added to each password makes such tables useless.

```go
sum := sha256.Sum256([]byte("hi"))
fmt.Printf("%x\n", sum) // the hash as hex text
```

# Task

1. Finish `hashOf`: return the SHA-256 of `pw` as hex text.
2. In the inner loop, `break` as soon as the guess is found, so no more hashes are wasted.
3. Add one to `tried` for every hash you compute, and print `Tried <n> hashes` after the users.
4. Build `table`: for every word in the wordlist, set `table[hashOf(word)] = word`. Then print `Table lookup: dora ->` and `table[stored["dora"]]`.

# Hint

```go
func hashOf(pw string) string {
	return fmt.Sprintf("%x", sha256.Sum256([]byte(pw)))
}
```

```go
for _, guess := range wordlist {
	tried++
	if hashOf(guess) == stored[user] {
		found = guess
		break
	}
}
```

```go
for _, w := range wordlist {
	table[hashOf(w)] = w
}
fmt.Println("Table lookup: dora ->", table[stored["dora"]])
```

# Starter

```go
package main

import (
	"crypto/sha256"
	"fmt"
)

// Hashes from a practice CTF challenge.
var stored = map[string]string{
	"bob":   "a69ff0ac9593f81f1459678990c450bc0400bfbf69dffa05813c59578f8b3049",
	"alice": "d6c2972f034d38c2714f92a86f8ef128be39e544ec22d62fe3fb6d4772151945",
	"dora":  "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
}

var wordlist = []string{"123456", "password", "qwerty", "carrot123"}

func hashOf(pw string) string {
	// Step 1: hash pw and return it as hex text
	_ = sha256.Sum256
	return pw
}

func main() {
	tried := 0
	for _, user := range []string{"alice", "bob", "dora"} {
		found := ""
		for _, guess := range wordlist {
			// Step 3: count this hash in tried
			if hashOf(guess) == stored[user] {
				found = guess
				// Step 2: stop looking once it is found
			}
		}
		if found != "" {
			fmt.Println(user, "->", found)
		} else {
			fmt.Println(user, "-> not in the wordlist")
		}
	}
	fmt.Println("Tried", tried, "hashes")

	table := map[string]string{}
	// Step 4: fill table and look up dora's hash
	_ = table // you can delete this line
}
```

# Solution

```go
package main

import (
	"crypto/sha256"
	"fmt"
)

// Hashes from a practice CTF challenge.
var stored = map[string]string{
	"bob":   "a69ff0ac9593f81f1459678990c450bc0400bfbf69dffa05813c59578f8b3049",
	"alice": "d6c2972f034d38c2714f92a86f8ef128be39e544ec22d62fe3fb6d4772151945",
	"dora":  "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
}

var wordlist = []string{"123456", "password", "qwerty", "carrot123"}

func hashOf(pw string) string {
	return fmt.Sprintf("%x", sha256.Sum256([]byte(pw)))
}

func main() {
	tried := 0
	for _, user := range []string{"alice", "bob", "dora"} {
		found := ""
		for _, guess := range wordlist {
			tried++
			if hashOf(guess) == stored[user] {
				found = guess
				break
			}
		}
		if found != "" {
			fmt.Println(user, "->", found)
		} else {
			fmt.Println(user, "-> not in the wordlist")
		}
	}
	fmt.Println("Tried", tried, "hashes")

	table := map[string]string{}
	for _, w := range wordlist {
		table[hashOf(w)] = w
	}
	fmt.Println("Table lookup: dora ->", table[stored["dora"]])
}
```

# Expected

```text
alice -> not in the wordlist
bob -> carrot123
dora -> password
Tried 10 hashes
Table lookup: dora -> password
```
