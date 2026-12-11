---
id: 66
title: The Careful Crawler
concept: A scoped crawler with net/url ResolveReference and a queue
---

# Story

Gofi wants a map of every page in the lab app, so it writes a crawler: visit a page, collect its links, visit those, and so on. A careless crawler wanders off to other people's sites, clicks "log out" and ends its own session, or never stops. Gofi's crawler has three rules: stay on the lab host, never follow a logout link, and stop at a page cap.

# Lesson

Links on a page are often relative (`shop`, `/about`, `//cdn.example/app.js`). `ResolveReference` turns them into full URLs, the way a browser does:

```go
base, _ := url.Parse("http://127.0.0.1:8080/shop")
ref, _ := url.Parse("/shop/1#top")
u := base.ResolveReference(ref)
u.Fragment = ""           // "#top" is the same page
fmt.Println(u.String())  // http://127.0.0.1:8080/shop/1
fmt.Println(u.Host)      // 127.0.0.1:8080
```

A crawl is a queue: take the first page off the front, and add new links to the back. A `seen` map makes sure no page goes in twice.

`mailto:` links have no host, and `//cdn.example` keeps the scheme but changes the host. Checking `Scheme` and `Host` catches both.

# Task

Finish `crawl`. The lab site is the `site` map.

1. Loop while the queue is not empty and `visited` is under `limit`. Take the first page off the queue, print `"visit"` and the page, and add one to `visited`.
2. Parse the page into `base`. For each link on the page, parse it and resolve it against `base`. Skip links that do not parse.
3. Clear the fragment. If the scheme is not `"http"` or the host is not `host`, add one to `offScope` and skip the link.
4. If the path contains `"logout"`, add one to `logouts` and skip it.
5. Turn the URL back into a string. If it is not in `seen`, mark it and add it to the back of the queue.
6. After the loop, print the skipped counts (already there). If the queue still has pages, print `"stopped at the cap of 6 pages, 2 left"` using `limit` and the queue length.

# Hint

```go
for len(queue) > 0 && visited < limit {
	page := queue[0]
	queue = queue[1:]
	fmt.Println("visit", page)
	visited++
	base, _ := url.Parse(page)
	for _, href := range site[page] {
		ref, err := url.Parse(href)
		if err != nil {
			continue
		}
		u := base.ResolveReference(ref)
		u.Fragment = ""
		if u.Scheme != "http" || u.Host != host {
			offScope++
			continue
		}
		if strings.Contains(u.Path, "logout") {
			logouts++
			continue
		}
		link := u.String()
		if !seen[link] {
			seen[link] = true
			queue = append(queue, link)
		}
	}
}
fmt.Printf("skipped %d off-scope links and %d logout links\n", offScope, logouts)
if len(queue) > 0 {
	fmt.Printf("stopped at the cap of %d pages, %d left\n", limit, len(queue))
}
```

# Starter

```go
package main

import (
	"fmt"
	"net/url"
	"strings"
)

// The lab site: each page and the links on it.
var site = map[string][]string{
	"http://127.0.0.1:8080/":       {"/about", "shop", "https://other.example/", "/logout"},
	"http://127.0.0.1:8080/about":  {"/", "/team#top", "mailto:gofi@lab.test"},
	"http://127.0.0.1:8080/shop":   {"/shop/1", "/shop/2", "//cdn.example/app.js", "/shop/3"},
	"http://127.0.0.1:8080/team":   {"/about", "/admin/logout"},
	"http://127.0.0.1:8080/shop/1": {"/shop/2", "/shop/1?ref=home"},
	"http://127.0.0.1:8080/shop/2": {"/shop"},
	"http://127.0.0.1:8080/shop/3": {"/shop/4"},
}

const host = "127.0.0.1:8080" // the only host Gofi may visit

func crawl(start string, limit int) {
	queue := []string{start}
	seen := map[string]bool{start: true}
	visited, offScope, logouts := 0, 0, 0
	// Step 1: take pages off the front of the queue until the cap
	// Step 2: resolve each link against the page
	// Step 3: drop the fragment, skip links off the lab host
	// Step 4: skip logout links
	// Step 5: queue links you have not seen
	_, _, _, _, _ = url.Parse, strings.Contains, seen, queue, visited // you can delete this line
	fmt.Printf("skipped %d off-scope links and %d logout links\n", offScope, logouts)
	// Step 6: say if the crawl stopped at the cap
}

func main() {
	crawl("http://127.0.0.1:8080/", 6)
}
```

# Solution

```go
package main

import (
	"fmt"
	"net/url"
	"strings"
)

// The lab site: each page and the links on it.
var site = map[string][]string{
	"http://127.0.0.1:8080/":       {"/about", "shop", "https://other.example/", "/logout"},
	"http://127.0.0.1:8080/about":  {"/", "/team#top", "mailto:gofi@lab.test"},
	"http://127.0.0.1:8080/shop":   {"/shop/1", "/shop/2", "//cdn.example/app.js", "/shop/3"},
	"http://127.0.0.1:8080/team":   {"/about", "/admin/logout"},
	"http://127.0.0.1:8080/shop/1": {"/shop/2", "/shop/1?ref=home"},
	"http://127.0.0.1:8080/shop/2": {"/shop"},
	"http://127.0.0.1:8080/shop/3": {"/shop/4"},
}

const host = "127.0.0.1:8080" // the only host Gofi may visit

func crawl(start string, limit int) {
	queue := []string{start}
	seen := map[string]bool{start: true}
	visited, offScope, logouts := 0, 0, 0
	for len(queue) > 0 && visited < limit {
		page := queue[0]
		queue = queue[1:]
		fmt.Println("visit", page)
		visited++
		base, _ := url.Parse(page)
		for _, href := range site[page] {
			ref, err := url.Parse(href)
			if err != nil {
				continue
			}
			u := base.ResolveReference(ref)
			u.Fragment = ""
			if u.Scheme != "http" || u.Host != host {
				offScope++
				continue
			}
			if strings.Contains(u.Path, "logout") {
				logouts++
				continue
			}
			link := u.String()
			if !seen[link] {
				seen[link] = true
				queue = append(queue, link)
			}
		}
	}
	fmt.Printf("skipped %d off-scope links and %d logout links\n", offScope, logouts)
	if len(queue) > 0 {
		fmt.Printf("stopped at the cap of %d pages, %d left\n", limit, len(queue))
	}
}

func main() {
	crawl("http://127.0.0.1:8080/", 6)
}
```

# Expected

```text
visit http://127.0.0.1:8080/
visit http://127.0.0.1:8080/about
visit http://127.0.0.1:8080/shop
visit http://127.0.0.1:8080/team
visit http://127.0.0.1:8080/shop/1
visit http://127.0.0.1:8080/shop/2
skipped 3 off-scope links and 2 logout links
stopped at the cap of 6 pages, 2 left
```
