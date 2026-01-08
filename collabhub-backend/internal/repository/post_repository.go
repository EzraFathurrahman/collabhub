package repository

import (
	"context"
	"errors"
	"fmt"

	"github.com/collabhub/backend/internal/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/pgvector/pgvector-go"
)

var ErrPostNotFound = errors.New("post not found")

type PostRepository struct {
	pool *pgxpool.Pool
}

func NewPostRepository(pool *pgxpool.Pool) *PostRepository {
	return &PostRepository{pool: pool}
}

func (r *PostRepository) Create(ctx context.Context, post *models.Post) error {
	query := `
		INSERT INTO posts (id, creator_id, title, description, is_anonymous, alias_name, team_size, communication_link, status, created_at, updated_at, expires_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
	`

	_, err := r.pool.Exec(ctx, query,
		post.ID,
		post.CreatorID,
		post.Title,
		post.Description,
		post.IsAnonymous,
		post.AliasName,
		post.TeamSize,
		post.CommunicationLink,
		post.Status,
		post.CreatedAt,
		post.UpdatedAt,
		post.ExpiresAt,
	)

	if err != nil {
		return fmt.Errorf("failed to create post: %w", err)
	}

	return nil
}

func (r *PostRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.Post, error) {
	query := `
		SELECT id, creator_id, title, description, is_anonymous, alias_name, team_size, communication_link, status, created_at, updated_at, expires_at
		FROM posts
		WHERE id = $1
	`

	post := &models.Post{}
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&post.ID,
		&post.CreatorID,
		&post.Title,
		&post.Description,
		&post.IsAnonymous,
		&post.AliasName,
		&post.TeamSize,
		&post.CommunicationLink,
		&post.Status,
		&post.CreatedAt,
		&post.UpdatedAt,
		&post.ExpiresAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrPostNotFound
		}
		return nil, fmt.Errorf("failed to get post: %w", err)
	}

	return post, nil
}

func (r *PostRepository) GetWithDetails(ctx context.Context, id uuid.UUID) (*models.PostWithDetails, error) {
	post, err := r.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	// Get creator info
	var creator *models.UserResponse
	if !post.IsAnonymous {
		creatorQuery := `SELECT id, email, display_name FROM users WHERE id = $1`
		user := &models.UserResponse{}
		err = r.pool.QueryRow(ctx, creatorQuery, post.CreatorID).Scan(&user.ID, &user.Email, &user.DisplayName)
		if err == nil {
			creator = user
		}
	}

	// Get tags
	tags, err := r.getPostTags(ctx, id)
	if err != nil {
		return nil, err
	}

	// Get submission count
	var submissionCount int
	countQuery := `SELECT COUNT(*) FROM submissions WHERE post_id = $1`
	r.pool.QueryRow(ctx, countQuery, id).Scan(&submissionCount)

	return &models.PostWithDetails{
		Post:            *post,
		Creator:         creator,
		Tags:            tags,
		SubmissionCount: submissionCount,
	}, nil
}

func (r *PostRepository) List(ctx context.Context, params models.PostListParams) ([]models.PostWithDetails, int, error) {
	// Build query with filters
	query := `
		SELECT DISTINCT p.id, p.creator_id, p.title, p.description, p.is_anonymous, p.alias_name, 
			   p.team_size, p.communication_link, p.status, p.created_at, p.updated_at, p.expires_at,
			   u.id as user_id, u.email, u.display_name,
			   (SELECT COUNT(*) FROM submissions s WHERE s.post_id = p.id) as submission_count
		FROM posts p
		LEFT JOIN users u ON p.creator_id = u.id
	`

	countQuery := `SELECT COUNT(DISTINCT p.id) FROM posts p`
	var conditions []string
	var args []interface{}
	argNum := 1

	// Filter by tags
	if len(params.Tags) > 0 {
		query += ` LEFT JOIN post_tags pt ON p.id = pt.post_id
				   LEFT JOIN tags t ON pt.tag_id = t.id`
		countQuery += ` LEFT JOIN post_tags pt ON p.id = pt.post_id
					    LEFT JOIN tags t ON pt.tag_id = t.id`

		conditions = append(conditions, fmt.Sprintf("t.name = ANY($%d)", argNum))
		args = append(args, params.Tags)
		argNum++
	}

	// Filter by status
	if params.Status != nil {
		conditions = append(conditions, fmt.Sprintf("p.status = $%d", argNum))
		args = append(args, *params.Status)
		argNum++
	} else {
		conditions = append(conditions, fmt.Sprintf("p.status = $%d", argNum))
		args = append(args, models.PostStatusActive)
		argNum++
	}

	// Add conditions to query
	if len(conditions) > 0 {
		whereClause := " WHERE " + conditions[0]
		for i := 1; i < len(conditions); i++ {
			whereClause += " AND " + conditions[i]
		}
		query += whereClause
		countQuery += whereClause
	}

	// Get total count
	var total int
	err := r.pool.QueryRow(ctx, countQuery, args...).Scan(&total)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get total count: %w", err)
	}

	// Add ordering and pagination
	query += " ORDER BY p.created_at DESC"
	query += fmt.Sprintf(" LIMIT $%d OFFSET $%d", argNum, argNum+1)
	args = append(args, params.Limit, (params.Page-1)*params.Limit)

	rows, err := r.pool.Query(ctx, query, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to list posts: %w", err)
	}
	defer rows.Close()

	var posts []models.PostWithDetails
	for rows.Next() {
		var post models.PostWithDetails
		var userID *uuid.UUID
		var email, displayName *string

		err := rows.Scan(
			&post.ID,
			&post.CreatorID,
			&post.Title,
			&post.Description,
			&post.IsAnonymous,
			&post.AliasName,
			&post.TeamSize,
			&post.CommunicationLink,
			&post.Status,
			&post.CreatedAt,
			&post.UpdatedAt,
			&post.ExpiresAt,
			&userID,
			&email,
			&displayName,
			&post.SubmissionCount,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan post: %w", err)
		}

		if !post.IsAnonymous && userID != nil {
			post.Creator = &models.UserResponse{
				ID:          *userID,
				Email:       *email,
				DisplayName: displayName,
			}
		}

		// Get tags for this post
		post.Tags, _ = r.getPostTags(ctx, post.ID)

		posts = append(posts, post)
	}

	return posts, total, nil
}

func (r *PostRepository) GetByCreator(ctx context.Context, creatorID uuid.UUID, status models.PostStatus) ([]models.PostWithDetails, error) {
	query := `
		SELECT p.id, p.creator_id, p.title, p.description, p.is_anonymous, p.alias_name, 
			   p.team_size, p.communication_link, p.status, p.created_at, p.updated_at, p.expires_at,
			   (SELECT COUNT(*) FROM submissions s WHERE s.post_id = p.id) as submission_count
		FROM posts p
		WHERE p.creator_id = $1 AND p.status = $2
		ORDER BY p.created_at DESC
	`

	rows, err := r.pool.Query(ctx, query, creatorID, status)
	if err != nil {
		return nil, fmt.Errorf("failed to get posts by creator: %w", err)
	}
	defer rows.Close()

	var posts []models.PostWithDetails
	for rows.Next() {
		var post models.PostWithDetails
		err := rows.Scan(
			&post.ID,
			&post.CreatorID,
			&post.Title,
			&post.Description,
			&post.IsAnonymous,
			&post.AliasName,
			&post.TeamSize,
			&post.CommunicationLink,
			&post.Status,
			&post.CreatedAt,
			&post.UpdatedAt,
			&post.ExpiresAt,
			&post.SubmissionCount,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan post: %w", err)
		}

		post.Tags, _ = r.getPostTags(ctx, post.ID)
		posts = append(posts, post)
	}

	return posts, nil
}

func (r *PostRepository) Update(ctx context.Context, post *models.Post) error {
	query := `
		UPDATE posts
		SET title = $1, description = $2, is_anonymous = $3, alias_name = $4, team_size = $5,
			communication_link = $6, updated_at = NOW()
		WHERE id = $7
	`

	result, err := r.pool.Exec(ctx, query,
		post.Title,
		post.Description,
		post.IsAnonymous,
		post.AliasName,
		post.TeamSize,
		post.CommunicationLink,
		post.ID,
	)

	if err != nil {
		return fmt.Errorf("failed to update post: %w", err)
	}

	if result.RowsAffected() == 0 {
		return ErrPostNotFound
	}

	return nil
}

func (r *PostRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM posts WHERE id = $1`

	result, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete post: %w", err)
	}

	if result.RowsAffected() == 0 {
		return ErrPostNotFound
	}

	return nil
}

func (r *PostRepository) Revive(ctx context.Context, id uuid.UUID) error {
	query := `
		UPDATE posts
		SET status = 'active', expires_at = NOW() + INTERVAL '30 days', updated_at = NOW()
		WHERE id = $1
	`

	result, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to revive post: %w", err)
	}

	if result.RowsAffected() == 0 {
		return ErrPostNotFound
	}

	return nil
}

func (r *PostRepository) UpdateEmbedding(ctx context.Context, id uuid.UUID, embedding pgvector.Vector) error {
	query := `UPDATE posts SET embedding = $1 WHERE id = $2`

	_, err := r.pool.Exec(ctx, query, embedding, id)
	if err != nil {
		return fmt.Errorf("failed to update embedding: %w", err)
	}

	return nil
}

func (r *PostRepository) FindSimilar(ctx context.Context, postID uuid.UUID, embedding pgvector.Vector, limit int) ([]models.SimilarPost, error) {
	query := `
		SELECT p.id, p.title, p.description, p.is_anonymous, p.alias_name, p.team_size,
			   p.status, p.created_at, p.expires_at,
			   u.id as user_id, u.email, u.display_name,
			   (SELECT COUNT(*) FROM submissions s WHERE s.post_id = p.id) as submission_count,
			   1 - (p.embedding <=> $1::vector) as similarity
		FROM posts p
		LEFT JOIN users u ON p.creator_id = u.id
		WHERE p.id != $2 AND p.status = 'active' AND p.embedding IS NOT NULL
		ORDER BY p.embedding <=> $1::vector
		LIMIT $3
	`

	rows, err := r.pool.Query(ctx, query, embedding, postID, limit)
	if err != nil {
		return nil, fmt.Errorf("failed to find similar posts: %w", err)
	}
	defer rows.Close()

	var posts []models.SimilarPost
	for rows.Next() {
		var post models.SimilarPost
		var userID *uuid.UUID
		var email, displayName *string

		err := rows.Scan(
			&post.ID,
			&post.Title,
			&post.Description,
			&post.IsAnonymous,
			&post.AliasName,
			&post.TeamSize,
			&post.Status,
			&post.CreatedAt,
			&post.ExpiresAt,
			&userID,
			&email,
			&displayName,
			&post.SubmissionCount,
			&post.SimilarityScore,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan similar post: %w", err)
		}

		if !post.IsAnonymous && userID != nil {
			post.Creator = &models.UserResponse{
				ID:          *userID,
				Email:       *email,
				DisplayName: displayName,
			}
		}

		post.Tags, _ = r.getPostTags(ctx, post.ID)
		posts = append(posts, post)
	}

	return posts, nil
}

func (r *PostRepository) getPostTags(ctx context.Context, postID uuid.UUID) ([]models.Tag, error) {
	query := `
		SELECT t.id, t.name, t.created_at
		FROM tags t
		JOIN post_tags pt ON t.id = pt.tag_id
		WHERE pt.post_id = $1
	`

	rows, err := r.pool.Query(ctx, query, postID)
	if err != nil {
		return nil, fmt.Errorf("failed to get post tags: %w", err)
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

func (r *PostRepository) AddTags(ctx context.Context, postID uuid.UUID, tagIDs []uuid.UUID) error {
	if len(tagIDs) == 0 {
		return nil
	}

	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	for _, tagID := range tagIDs {
		_, err := tx.Exec(ctx, `INSERT INTO post_tags (post_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, postID, tagID)
		if err != nil {
			return fmt.Errorf("failed to add tag: %w", err)
		}
	}

	return tx.Commit(ctx)
}

func (r *PostRepository) RemoveTags(ctx context.Context, postID uuid.UUID) error {
	_, err := r.pool.Exec(ctx, `DELETE FROM post_tags WHERE post_id = $1`, postID)
	return err
}
