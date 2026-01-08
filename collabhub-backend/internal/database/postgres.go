package database

import (
	"context"
	"fmt"
	"time"

	"github.com/collabhub/backend/internal/config"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Database struct {
	Pool *pgxpool.Pool
}

func New(cfg config.DatabaseConfig) (*Database, error) {
	dsn := fmt.Sprintf(
		"postgres://%s:%s@%s:%d/%s?sslmode=%s",
		cfg.User,
		cfg.Password,
		cfg.Host,
		cfg.Port,
		cfg.Name,
		cfg.SSLMode,
	)

	poolConfig, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to parse database config: %w", err)
	}

	// Configure connection pool
	poolConfig.MaxConns = 25
	poolConfig.MinConns = 5
	poolConfig.MaxConnLifetime = time.Hour
	poolConfig.MaxConnIdleTime = 30 * time.Minute
	poolConfig.HealthCheckPeriod = time.Minute

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	pool, err := pgxpool.NewWithConfig(ctx, poolConfig)
	if err != nil {
		return nil, fmt.Errorf("failed to create connection pool: %w", err)
	}

	// Test connection
	if err := pool.Ping(ctx); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return &Database{Pool: pool}, nil
}

func (db *Database) Close() {
	if db.Pool != nil {
		db.Pool.Close()
	}
}

// RunMigrations initializes the database schema
func (db *Database) RunMigrations(ctx context.Context) error {
	migrations := []string{
		// Enable pgvector extension (commented out - install pgvector first)
		// `CREATE EXTENSION IF NOT EXISTS vector;`,

		// Users table
		`CREATE TABLE IF NOT EXISTS users (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			email VARCHAR(255) UNIQUE NOT NULL,
			password_hash VARCHAR(255) NOT NULL,
			display_name VARCHAR(100),
			created_at TIMESTAMP DEFAULT NOW(),
			updated_at TIMESTAMP DEFAULT NOW()
		);`,
		`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`,

		// Posts table
		`CREATE TABLE IF NOT EXISTS posts (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			creator_id UUID REFERENCES users(id) ON DELETE CASCADE,
			title VARCHAR(255) NOT NULL,
			description TEXT NOT NULL,
			is_anonymous BOOLEAN DEFAULT false,
			alias_name VARCHAR(100),
			team_size INT,
			communication_link VARCHAR(500) NOT NULL,
			status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'expired', 'archived')),
			-- embedding vector(768),  -- Commented out - requires pgvector extension
			created_at TIMESTAMP DEFAULT NOW(),
			updated_at TIMESTAMP DEFAULT NOW(),
			expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '30 days'
		);`,
		`CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);`,
		`CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);`,
		`CREATE INDEX IF NOT EXISTS idx_posts_expires_at ON posts(expires_at);`,
		`CREATE INDEX IF NOT EXISTS idx_posts_creator_id ON posts(creator_id);`,

		// Tags table
		`CREATE TABLE IF NOT EXISTS tags (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			name VARCHAR(50) UNIQUE NOT NULL,
			created_at TIMESTAMP DEFAULT NOW()
		);`,
		`CREATE INDEX IF NOT EXISTS idx_tags_name ON tags(name);`,

		// Post-Tags junction table
		`CREATE TABLE IF NOT EXISTS post_tags (
			post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
			tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
			created_at TIMESTAMP DEFAULT NOW(),
			PRIMARY KEY (post_id, tag_id)
		);`,
		`CREATE INDEX IF NOT EXISTS idx_post_tags_post_id ON post_tags(post_id);`,
		`CREATE INDEX IF NOT EXISTS idx_post_tags_tag_id ON post_tags(tag_id);`,

		// Submissions table
		`CREATE TABLE IF NOT EXISTS submissions (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
			user_id UUID REFERENCES users(id) ON DELETE CASCADE,
			reason TEXT NOT NULL,
			offer TEXT NOT NULL,
			created_at TIMESTAMP DEFAULT NOW(),
			UNIQUE(post_id, user_id)
		);`,
		`CREATE INDEX IF NOT EXISTS idx_submissions_post_id ON submissions(post_id);`,
		`CREATE INDEX IF NOT EXISTS idx_submissions_user_id ON submissions(user_id);`,
		`CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON submissions(created_at DESC);`,
	}

	for _, migration := range migrations {
		if _, err := db.Pool.Exec(ctx, migration); err != nil {
			return fmt.Errorf("failed to run migration: %w", err)
		}
	}

	// Try to create vector index (may fail if not enough data)
	_, _ = db.Pool.Exec(ctx, `CREATE INDEX IF NOT EXISTS idx_posts_embedding ON posts USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);`)

	return nil
}

// ExpireOldPosts updates status of expired posts
func (db *Database) ExpireOldPosts(ctx context.Context) (int64, error) {
	result, err := db.Pool.Exec(ctx, `
		UPDATE posts 
		SET status = 'expired', updated_at = NOW() 
		WHERE status = 'active' AND expires_at <= NOW()
	`)
	if err != nil {
		return 0, fmt.Errorf("failed to expire posts: %w", err)
	}
	return result.RowsAffected(), nil
}
