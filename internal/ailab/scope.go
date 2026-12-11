package ailab

import (
	"errors"
	"fmt"
	"net"
	"net/netip"
	"net/url"
)

// ErrOutOfScope is returned for any target that is not this machine.
var ErrOutOfScope = errors.New("out of scope: lab tools only talk to 127.0.0.1 or ::1")

var (
	loopback4 = netip.MustParseAddr("127.0.0.1")
	loopback6 = netip.IPv6Loopback()
)

// checkHost accepts only the literal addresses 127.0.0.1 and ::1. Host names,
// even "localhost", are refused: a name can be pointed anywhere, an address
// cannot. This is the fail-closed scope guard every tool shares.
func checkHost(host string) error {
	addr, err := netip.ParseAddr(host)
	if err != nil {
		return fmt.Errorf("%w (got %q; use 127.0.0.1)", ErrOutOfScope, host)
	}
	addr = addr.Unmap()
	if addr != loopback4 && addr != loopback6 {
		return fmt.Errorf("%w (got %s)", ErrOutOfScope, addr)
	}
	return nil
}

// CheckTarget parses a tool's -target flag and returns it only when it points
// at the lab on this machine.
func CheckTarget(raw string) (*url.URL, error) {
	u, err := url.Parse(raw)
	if err != nil {
		return nil, fmt.Errorf("bad target %q: %v", raw, err)
	}
	if u.Scheme != "http" && u.Scheme != "https" {
		return nil, fmt.Errorf("%w (scheme %q; use http://127.0.0.1:PORT)", ErrOutOfScope, u.Scheme)
	}
	if u.User != nil {
		return nil, fmt.Errorf("%w (no user names or passwords in the target)", ErrOutOfScope)
	}
	if err := checkHost(u.Hostname()); err != nil {
		return nil, err
	}
	return u, nil
}

// CheckListenAddr makes sure the demo server only listens on this machine.
func CheckListenAddr(addr string) error {
	host, _, err := net.SplitHostPort(addr)
	if err != nil {
		return fmt.Errorf("bad listen address %q: %v", addr, err)
	}
	return checkHost(host)
}
