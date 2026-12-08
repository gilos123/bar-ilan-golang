package leaderboard

import (
	"context"
	"sort"
	"sync"
)

// MemoryStore keeps players in memory. It is used by tests and by a local
// server started without Supabase settings.
type MemoryStore struct {
	mu      sync.Mutex
	players map[string]Player
}

func NewMemoryStore() *MemoryStore { return &MemoryStore{players: map[string]Player{}} }

// before reports whether a ranks above b on the board.
func before(a, b Player) bool {
	if a.Stars != b.Stars {
		return a.Stars > b.Stars
	}
	if a.Levels != b.Levels {
		return a.Levels > b.Levels
	}
	return a.UpdatedAt.Before(b.UpdatedAt)
}

func (m *MemoryStore) Top(_ context.Context, n int) ([]Player, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	all := make([]Player, 0, len(m.players))
	for _, p := range m.players {
		all = append(all, p)
	}
	sort.Slice(all, func(i, j int) bool { return before(all[i], all[j]) })
	if len(all) > n {
		all = all[:n]
	}
	return all, nil
}

func (m *MemoryStore) Get(_ context.Context, id string) (Player, bool, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	p, ok := m.players[id]
	return p, ok, nil
}

func (m *MemoryStore) Put(_ context.Context, p Player) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.players[p.ID] = p
	return nil
}

func (m *MemoryStore) Delete(_ context.Context, id string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	delete(m.players, id)
	return nil
}

func (m *MemoryStore) CountAhead(_ context.Context, p Player, exact bool) (int, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	n := 0
	for _, o := range m.players {
		better := o.Stars > p.Stars || (o.Stars == p.Stars && o.Levels > p.Levels)
		if exact && !better {
			better = o.Stars == p.Stars && o.Levels == p.Levels && o.UpdatedAt.Before(p.UpdatedAt)
		}
		if better {
			n++
		}
	}
	return n, nil
}
