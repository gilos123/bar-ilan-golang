package ailab

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

// Client talks to the lab over HTTP. It is built only from a target that
// passed CheckTarget, and it keeps checking: no proxy, no redirects, and the
// dialer refuses any address that is not loopback.
type Client struct {
	base *url.URL
	http *http.Client
	pace *pacer
}

// pacer spaces requests out, so no tool floods even the local lab.
type pacer struct {
	mu   sync.Mutex
	gap  time.Duration
	last time.Time
}

func (p *pacer) wait(ctx context.Context) error {
	p.mu.Lock()
	next := p.last.Add(p.gap)
	now := time.Now()
	if next.Before(now) {
		next = now
	}
	p.last = next
	p.mu.Unlock()
	select {
	case <-time.After(time.Until(next)):
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

// DefaultGap is the pause between two requests of a tool: at most 20 a second.
const DefaultGap = 50 * time.Millisecond

// SetGap changes the pause between requests (tests use 0).
func (c *Client) SetGap(d time.Duration) { c.pace.gap = d }

// NewClient checks the target and returns a client for it.
func NewClient(target string) (*Client, error) {
	u, err := CheckTarget(target)
	if err != nil {
		return nil, err
	}
	return &Client{base: u, http: labHTTPClient(), pace: &pacer{gap: DefaultGap}}, nil
}

// labHTTPClient is an http.Client that can only reach 127.0.0.1 or ::1.
func labHTTPClient() *http.Client {
	dialer := &net.Dialer{Timeout: 5 * time.Second}
	tr := &http.Transport{
		Proxy: nil, // never send lab traffic through a proxy
		DialContext: func(ctx context.Context, network, addr string) (net.Conn, error) {
			host, _, err := net.SplitHostPort(addr)
			if err != nil {
				return nil, err
			}
			if err := checkHost(host); err != nil {
				return nil, err
			}
			return dialer.DialContext(ctx, network, addr)
		},
		MaxIdleConns:    4,
		IdleConnTimeout: 30 * time.Second,
	}
	return &http.Client{
		Transport: tr,
		Timeout:   30 * time.Second,
		CheckRedirect: func(*http.Request, []*http.Request) error {
			return http.ErrUseLastResponse // a lab tool never follows a redirect
		},
	}
}

// Base is the target address the client was built with.
func (c *Client) Base() string { return c.base.String() }

// Guarded returns a client for the guarded copy of the demo (/ai/guarded).
func (c *Client) Guarded() *Client {
	return &Client{base: c.base.JoinPath("guarded"), http: c.http, pace: c.pace}
}

// Reply is what a lab call returns: status, headers and body.
type Reply struct {
	Status int
	Header http.Header
	Body   []byte
}

// Post sends a JSON body to path under the target and decodes a JSON answer
// into out (when out is not nil and the answer is JSON).
func (c *Client) Post(ctx context.Context, path string, in, out any) (Reply, error) {
	body, err := json.Marshal(in)
	if err != nil {
		return Reply{}, err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.base.JoinPath(path).String(), bytes.NewReader(body))
	if err != nil {
		return Reply{}, err
	}
	req.Header.Set("Content-Type", "application/json")
	return c.do(req, out)
}

// Get fetches path under the target.
func (c *Client) Get(ctx context.Context, path string, out any) (Reply, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.base.JoinPath(path).String(), nil)
	if err != nil {
		return Reply{}, err
	}
	return c.do(req, out)
}

func (c *Client) do(req *http.Request, out any) (Reply, error) {
	if err := c.pace.wait(req.Context()); err != nil {
		return Reply{}, err
	}
	resp, err := c.http.Do(req)
	if err != nil {
		return Reply{}, err
	}
	defer resp.Body.Close()
	b, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return Reply{}, err
	}
	r := Reply{Status: resp.StatusCode, Header: resp.Header, Body: b}
	if out != nil && strings.HasPrefix(resp.Header.Get("Content-Type"), "application/json") {
		if err := json.Unmarshal(b, out); err != nil {
			return r, fmt.Errorf("bad JSON from %s: %v", req.URL.Path, err)
		}
	}
	return r, nil
}
