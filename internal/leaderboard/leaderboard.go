// Package leaderboard holds the rules of the opt-in leaderboard: who may join,
// how scores are kept and how players are ranked. The data itself lives in
// the Supabase Postgres database (see supabase.go); this package is the only
// code that writes to it.
package leaderboard

import (
	"context"
	"errors"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"
)

// TopN is how many players the board shows.
const TopN = 20

// MaxLevels caps the levels a player can claim (there are fewer levels than this).
const MaxLevels = 100

// Row is one line of the board as the game shows it. Player ids are never sent.
type Row struct {
	Place  int    `json:"place"`
	Name   string `json:"name"`
	Stars  int    `json:"stars"`
	Levels int    `json:"levels"`
	Me     bool   `json:"me"`
}

// Player is a stored leaderboard entry.
type Player struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Stars     int       `json:"stars"`
	Levels    int       `json:"levels"`
	UpdatedAt time.Time `json:"updated_at"`
}

// Store is where players are kept. SupabaseStore is the real one; tests use
// MemoryStore.
type Store interface {
	// Top returns the best players in board order: stars, then levels, then
	// whoever got there first.
	Top(ctx context.Context, n int) ([]Player, error)
	// Get returns one player, or ok=false if there is no such player.
	Get(ctx context.Context, id string) (p Player, ok bool, err error)
	// Put adds or replaces a player.
	Put(ctx context.Context, p Player) error
	// Delete removes a player. Removing a missing player is not an error.
	Delete(ctx context.Context, id string) error
	// CountAhead counts players ranked above p. With exact=false only stars
	// and levels count; with exact=true ties are broken by UpdatedAt too.
	CountAhead(ctx context.Context, p Player, exact bool) (int, error)
}

// ErrInvalid marks a request the player can fix (bad name, bad numbers).
// Its message is shown to the player.
type ErrInvalid struct{ Msg string }

func (e ErrInvalid) Error() string { return e.Msg }

// IsInvalid reports whether err is a mistake in the request.
func IsInvalid(err error) bool {
	var e ErrInvalid
	return errors.As(err, &e)
}

var (
	idRE   = regexp.MustCompile(`^[A-Za-z0-9-]{8,64}$`)
	nameRE = regexp.MustCompile(`^[\p{L}\p{N} ._-]+$`)
	spaces = regexp.MustCompile(`\s+`)
)

// ValidID reports whether id looks like a player id made by the game.
func ValidID(id string) bool { return idRE.MatchString(id) }

// CleanName trims a nickname and squeezes inner spaces, then checks it:
// 1 to 20 letters, digits, spaces, dots, dashes or underscores.
func CleanName(name string) (string, error) {
	clean := spaces.ReplaceAllString(strings.TrimSpace(name), " ")
	if n := utf8.RuneCountInString(clean); n < 1 || n > 20 || !nameRE.MatchString(clean) {
		return "", ErrInvalid{"name must be 1 to 20 letters, digits, spaces, dots, dashes or underscores"}
	}
	return clean, nil
}

// Board is the top 20, plus the asking player's own row when they are lower
// down. `me` marks the asking player's row, so two players with the same
// nickname are never mixed up.
type Board struct {
	Store Store
	Now   func() time.Time // for tests; time.Now when nil
}

func (b Board) now() time.Time {
	if b.Now != nil {
		return b.Now()
	}
	return time.Now()
}

// Rows returns the board for the player with id me ("" for nobody).
func (b Board) Rows(ctx context.Context, me string) ([]Row, error) {
	top, err := b.Store.Top(ctx, TopN)
	if err != nil {
		return nil, err
	}
	rows := make([]Row, 0, len(top)+1)
	found := false
	for i, p := range top {
		isMe := me != "" && p.ID == me
		found = found || isMe
		rows = append(rows, Row{Place: i + 1, Name: p.Name, Stars: p.Stars, Levels: p.Levels, Me: isMe})
	}
	if found || me == "" || !ValidID(me) {
		return rows, nil
	}
	p, ok, err := b.Store.Get(ctx, me)
	if err != nil || !ok {
		return rows, err
	}
	ahead, err := b.Store.CountAhead(ctx, p, true)
	if err != nil {
		return nil, err
	}
	return append(rows, Row{Place: ahead + 1, Name: p.Name, Stars: p.Stars, Levels: p.Levels, Me: true}), nil
}

// Submit adds or updates a player and returns their rank (1 is best; players
// with the same stars and levels share a rank).
//
// It keeps the best numbers seen, so an old browser tab can't lower a score.
// The time only moves when the score really goes up: it breaks ties
// (whoever got there first ranks higher), and the game sends the score every
// time it opens, which alone must not push a player down the list.
func (b Board) Submit(ctx context.Context, id, name string, stars, levels int) (int, error) {
	if !ValidID(id) {
		return 0, ErrInvalid{"player id is missing or invalid"}
	}
	clean, err := CleanName(name)
	if err != nil {
		return 0, err
	}
	if levels < 0 || levels > MaxLevels {
		return 0, ErrInvalid{"levels is out of range"}
	}
	if stars < 0 || stars > levels*3 {
		return 0, ErrInvalid{"stars is out of range"}
	}

	p := Player{ID: id, Name: clean, Stars: stars, Levels: levels, UpdatedAt: b.now().UTC()}
	old, ok, err := b.Store.Get(ctx, id)
	if err != nil {
		return 0, err
	}
	if ok {
		improved := stars > old.Stars || levels > old.Levels
		p.Stars = max(old.Stars, stars)
		p.Levels = max(old.Levels, levels)
		if !improved {
			p.UpdatedAt = old.UpdatedAt
		}
	}
	if err := b.Store.Put(ctx, p); err != nil {
		return 0, err
	}
	ahead, err := b.Store.CountAhead(ctx, p, false)
	if err != nil {
		return 0, err
	}
	return ahead + 1, nil
}

// Leave removes a player from the board.
func (b Board) Leave(ctx context.Context, id string) error {
	if !ValidID(id) {
		return ErrInvalid{"player id is missing or invalid"}
	}
	return b.Store.Delete(ctx, id)
}
