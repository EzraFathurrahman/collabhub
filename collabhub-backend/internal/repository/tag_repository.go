package repository

import (
	"context"
	"errors"
	"fmt"

	"github.com/collabhub/backend/internal/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ErrTagNotFound = errors.New("tag not found")

type TagRepository struct {
	pool *pgxpool.Pool
}

func NewTagRepository(pool *pgxpool.Pool) *TagRepository {
	return &TagRepository{pool: pool}
}

func (r *TagRepository) Create(ctx context.Context, tag *models.Tag) error {
	query := `
		INSERT INTO tags (id, name, created_at)
		VALUES ($1, $2, $3)
		ON CONFLICT (name) DO NOTHING
	`

	_, err := r.pool.Exec(ctx, query, tag.ID, tag.Name, tag.CreatedAt)
	if err != nil {
		return fmt.Errorf("failed to create tag: %w", err)
	}

	return nil
}

func (r *TagRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.Tag, error) {
	query := `SELECT id, name, created_at FROM tags WHERE id = $1`

	tag := &models.Tag{}
	err := r.pool.QueryRow(ctx, query, id).Scan(&tag.ID, &tag.Name, &tag.CreatedAt)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTagNotFound
		}
		return nil, fmt.Errorf("failed to get tag: %w", err)
	}

	return tag, nil
}

func (r *TagRepository) GetByName(ctx context.Context, name string) (*models.Tag, error) {
	query := `SELECT id, name, created_at FROM tags WHERE LOWER(name) = LOWER($1)`

	tag := &models.Tag{}
	err := r.pool.QueryRow(ctx, query, name).Scan(&tag.ID, &tag.Name, &tag.CreatedAt)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTagNotFound
		}
		return nil, fmt.Errorf("failed to get tag by name: %w", err)
	}

	return tag, nil
}

func (r *TagRepository) GetOrCreate(ctx context.Context, name string) (*models.Tag, error) {
	// Try to get existing tag first
	tag, err := r.GetByName(ctx, name)
	if err == nil {
		return tag, nil
	}

	if !errors.Is(err, ErrTagNotFound) {
		return nil, err
	}

	// Create new tag
	tag = &models.Tag{
		ID:   uuid.New(),
		Name: name,
	}

	query := `
		INSERT INTO tags (id, name)
		VALUES ($1, $2)
		ON CONFLICT (name) DO UPDATE SET name = tags.name
		RETURNING id, name, created_at
	`

	err = r.pool.QueryRow(ctx, query, tag.ID, tag.Name).Scan(&tag.ID, &tag.Name, &tag.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("failed to create tag: %w", err)
	}

	return tag, nil
}

func (r *TagRepository) List(ctx context.Context) ([]models.Tag, error) {
	query := `SELECT id, name, created_at FROM tags ORDER BY name ASC`

	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to list tags: %w", err)
	}
	defer rows.Close()

	var tags []models.Tag
	for rows.Next() {
		var tag models.Tag
		if err := rows.Scan(&tag.ID, &tag.Name, &tag.CreatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan tag: %w", err)
		}
		tags = append(tags, tag)
	}

	if tags == nil {
		tags = []models.Tag{}
	}

	return tags, nil
}

func (r *TagRepository) GetPopular(ctx context.Context, limit int) ([]models.Tag, error) {
	query := `
		SELECT t.id, t.name, t.created_at, COUNT(pt.post_id) as usage_count
		FROM tags t
		LEFT JOIN post_tags pt ON t.id = pt.tag_id
		GROUP BY t.id, t.name, t.created_at
		ORDER BY usage_count DESC, t.name ASC
		LIMIT $1
	`

	rows, err := r.pool.Query(ctx, query, limit)
	if err != nil {
		return nil, fmt.Errorf("failed to get popular tags: %w", err)
	}
	defer rows.Close()

	var tags []models.Tag
	for rows.Next() {
		var tag models.Tag
		var usageCount int
		if err := rows.Scan(&tag.ID, &tag.Name, &tag.CreatedAt, &usageCount); err != nil {
			return nil, fmt.Errorf("failed to scan tag: %w", err)
		}
		tags = append(tags, tag)
	}

	if tags == nil {
		tags = []models.Tag{}
	}

	return tags, nil
}

func (r *TagRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM tags WHERE id = $1`

	result, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete tag: %w", err)
	}

	if result.RowsAffected() == 0 {
		return ErrTagNotFound
	}

	return nil
}
