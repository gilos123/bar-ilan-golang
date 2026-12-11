---
id: 58
title: The API Scout
concept: Reading API answers with encoding/json
---

# Story

Gofi logs in to the lab notes app as `gofi` and asks the API for "my notes". The answer comes back as JSON. But is every note really Gofi's? If the API also sends other people's notes, that is a classic API bug called BOLA (Broken Object Level Authorization: the server forgot to check who owns each record).

# Lesson

JSON is the text format most APIs answer in. `json.Unmarshal` fills Go values from it:

- A struct tag like `json:"owner"`, written in backquotes after a field, says which JSON key goes into that field.
- A JSON list `[...]` fits into a slice, like `[]note`.
- Always check the error: broken JSON is common.

```go
var n note
err := json.Unmarshal([]byte(`{"id":7,"owner":"gofi"}`), &n)
fmt.Println(n.ID, n.Owner, err) // 7 gofi <nil>
```

# Task

1. Unmarshal `answer` into `notes`. If it fails, print the error and return.
2. Loop over the notes and print `leak: note <id> belongs to <owner>` for every note whose owner is not `me`.
3. If a leaked note's text contains the word `password`, also print `  secret inside note <id>!` on the next line.
4. After the loop, print how many notes leaked, like `leaked: 2`.

# Hint

```go
if err := json.Unmarshal([]byte(answer), &notes); err != nil {
	fmt.Println(err)
	return
}
leaked := 0
for _, n := range notes {
	if n.Owner != me {
		fmt.Printf("leak: note %d belongs to %s\n", n.ID, n.Owner)
		if strings.Contains(n.Text, "password") {
			fmt.Printf("  secret inside note %d!\n", n.ID)
		}
		leaked++
	}
}
fmt.Println("leaked:", leaked)
```

# Starter

```go
package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type note struct {
	ID    int    `json:"id"`
	Owner string `json:"owner"`
	Text  string `json:"text"`
}

// The lab API's answer to GET /api/notes?mine=1 for the user "gofi".
const answer = `[
  {"id": 1, "owner": "gofi", "text": "buy carrots"},
  {"id": 2, "owner": "bolt", "text": "oil my gears"},
  {"id": 3, "owner": "gofi", "text": "practise Go"},
  {"id": 4, "owner": "admin", "text": "lab password is fake-123"}
]`

func main() {
	me := "gofi"
	var notes []note
	// Step 1: unmarshal answer into notes
	// Step 2: print every note that is not mine
	// Step 3: warn when a leaked note holds a password
	// Step 4: print how many leaked
	_ = json.Unmarshal   // you can delete this line
	_ = strings.Contains // and this one
	fmt.Println(me, len(notes))
}
```

# Solution

```go
package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type note struct {
	ID    int    `json:"id"`
	Owner string `json:"owner"`
	Text  string `json:"text"`
}

// The lab API's answer to GET /api/notes?mine=1 for the user "gofi".
const answer = `[
  {"id": 1, "owner": "gofi", "text": "buy carrots"},
  {"id": 2, "owner": "bolt", "text": "oil my gears"},
  {"id": 3, "owner": "gofi", "text": "practise Go"},
  {"id": 4, "owner": "admin", "text": "lab password is fake-123"}
]`

func main() {
	me := "gofi"
	var notes []note
	if err := json.Unmarshal([]byte(answer), &notes); err != nil {
		fmt.Println(err)
		return
	}
	leaked := 0
	for _, n := range notes {
		if n.Owner != me {
			fmt.Printf("leak: note %d belongs to %s\n", n.ID, n.Owner)
			if strings.Contains(n.Text, "password") {
				fmt.Printf("  secret inside note %d!\n", n.ID)
			}
			leaked++
		}
	}
	fmt.Println("leaked:", leaked)
}
```

# Expected

```text
leak: note 2 belongs to bolt
leak: note 4 belongs to admin
  secret inside note 4!
leaked: 2
```
