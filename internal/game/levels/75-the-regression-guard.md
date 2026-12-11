---
id: 75
title: The Regression Guard
concept: A regression test suite for business logic, with function values
---

# Story

The lab shop had three bugs: a transfer of minus 50 coins, a coupon that worked twice, and an order that shipped before it was paid. A later change can bring a fixed bug back, so Gofi writes one small test per bug and runs them on the old shop and the fixed one.

# Lesson

Business logic bugs are not about strange input bytes.
The request is normal, but the app forgets a rule: amounts must be positive, a coupon is used once, you pay before it ships.

A test can be a name and a function. Each test gets a fresh shop, so one test cannot spoil the next:

```go
type test struct {
	name string
	run  func(s *shop) bool
}

t := test{"ann starts with 100", func(s *shop) bool { return s.balance["ann"] == 100 }}
fmt.Println(t.name, t.run(newShop(false))) // ann starts with 100 true
```

A good regression test checks both the answer (an error came back) and the state (no money moved).
In a real project these become `_test.go` files that run on every push.

# Task

1. Add the test `"a negative transfer is refused"`: transferring `-50` from ann to ben must return an error, and ann must still have `100`.
2. Add `"a coupon works only once"`: apply `"GOFI10"` twice. The second call must fail, and the total must be `70`.
3. Add `"no shipping before payment"`: `ship()` on a new shop must return an error.
4. Finish `suite`: run each test on `newShop(strict)`, print `"  PASS "` or `"  FAIL "` and its name, and count the passes.
5. Fix `transfer`: when `s.strict` is on, refuse an amount of zero or less with an error.
6. Fix `applyCoupon` (refuse a coupon this cart already used) and `ship` (refuse until `s.paid`), also only when `s.strict` is on.

# Hint

```go
// Steps 1-3, in the tests list:
{"a negative transfer is refused", func(s *shop) bool {
	return s.transfer("ann", "ben", -50) != nil && s.balance["ann"] == 100
}},
{"a coupon works only once", func(s *shop) bool {
	s.applyCoupon("GOFI10")
	return s.applyCoupon("GOFI10") != nil && s.total == 70
}},
{"no shipping before payment", func(s *shop) bool {
	return s.ship() != nil
}},

// Step 4, in suite:
for _, t := range tests {
	if t.run(newShop(strict)) {
		passed++
		fmt.Println("  PASS", t.name)
	} else {
		fmt.Println("  FAIL", t.name)
	}
}

// Steps 5-6, the fixes:
if s.strict && amount <= 0 {
	return errors.New("amount must be above zero")
}
if s.strict && s.coupons[code] {
	return errors.New("coupon already used")
}
if s.strict && !s.paid {
	return errors.New("pay first")
}
```

# Starter

```go
package main

import (
	"errors"
	"fmt"
)

// shop is a toy version of the lab shop's API. With strict on, it has the fixes.
type shop struct {
	strict  bool
	balance map[string]int
	coupons map[string]bool // coupons this cart already used
	paid    bool
	total   int
}

func newShop(strict bool) *shop {
	return &shop{strict: strict, balance: map[string]int{"ann": 100, "ben": 100}, coupons: map[string]bool{}, total: 80}
}

func (s *shop) transfer(from, to string, amount int) error {
	// Step 5: when strict, refuse an amount of zero or less
	if s.balance[from] < amount {
		return errors.New("not enough money")
	}
	s.balance[from] -= amount
	s.balance[to] += amount
	return nil
}

func (s *shop) applyCoupon(code string) error {
	// Step 6: when strict, refuse a coupon that was used (and see ship)
	s.coupons[code] = true
	s.total -= 10
	return nil
}

func (s *shop) ship() error {
	// Step 6: when strict, refuse to ship before payment
	return nil
}

type test struct {
	name string
	run  func(s *shop) bool // true means the shop behaved
}

var tests = []test{
	{"a normal transfer works", func(s *shop) bool {
		return s.transfer("ann", "ben", 30) == nil && s.balance["ben"] == 130
	}},
	// Step 1: a negative transfer is refused
	// Step 2: a coupon works only once
	// Step 3: no shipping before payment
}

func suite(strict bool) {
	passed := 0
	// Step 4: run every test on a fresh shop and print PASS or FAIL
	fmt.Printf("%d of %d passed\n", passed, len(tests))
}

func main() {
	fmt.Println("old shop:")
	suite(false)
	fmt.Println("fixed shop:")
	suite(true)
}
```

# Solution

```go
package main

import (
	"errors"
	"fmt"
)

// shop is a toy version of the lab shop's API. With strict on, it has the fixes.
type shop struct {
	strict  bool
	balance map[string]int
	coupons map[string]bool // coupons this cart already used
	paid    bool
	total   int
}

func newShop(strict bool) *shop {
	return &shop{strict: strict, balance: map[string]int{"ann": 100, "ben": 100}, coupons: map[string]bool{}, total: 80}
}

func (s *shop) transfer(from, to string, amount int) error {
	if s.strict && amount <= 0 {
		return errors.New("amount must be above zero")
	}
	if s.balance[from] < amount {
		return errors.New("not enough money")
	}
	s.balance[from] -= amount
	s.balance[to] += amount
	return nil
}

func (s *shop) applyCoupon(code string) error {
	if s.strict && s.coupons[code] {
		return errors.New("coupon already used")
	}
	s.coupons[code] = true
	s.total -= 10
	return nil
}

func (s *shop) ship() error {
	if s.strict && !s.paid {
		return errors.New("pay first")
	}
	return nil
}

type test struct {
	name string
	run  func(s *shop) bool // true means the shop behaved
}

var tests = []test{
	{"a normal transfer works", func(s *shop) bool {
		return s.transfer("ann", "ben", 30) == nil && s.balance["ben"] == 130
	}},
	{"a negative transfer is refused", func(s *shop) bool {
		return s.transfer("ann", "ben", -50) != nil && s.balance["ann"] == 100
	}},
	{"a coupon works only once", func(s *shop) bool {
		s.applyCoupon("GOFI10")
		return s.applyCoupon("GOFI10") != nil && s.total == 70
	}},
	{"no shipping before payment", func(s *shop) bool {
		return s.ship() != nil
	}},
}

func suite(strict bool) {
	passed := 0
	for _, t := range tests {
		if t.run(newShop(strict)) {
			passed++
			fmt.Println("  PASS", t.name)
		} else {
			fmt.Println("  FAIL", t.name)
		}
	}
	fmt.Printf("%d of %d passed\n", passed, len(tests))
}

func main() {
	fmt.Println("old shop:")
	suite(false)
	fmt.Println("fixed shop:")
	suite(true)
}
```

# Expected

```text
old shop:
  PASS a normal transfer works
  FAIL a negative transfer is refused
  FAIL a coupon works only once
  FAIL no shipping before payment
1 of 4 passed
fixed shop:
  PASS a normal transfer works
  PASS a negative transfer is refused
  PASS a coupon works only once
  PASS no shipping before payment
4 of 4 passed
```
