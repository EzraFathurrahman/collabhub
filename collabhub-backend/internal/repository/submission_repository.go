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

var ErrSubmissionNotFound = errors.New("submission not found")
var ErrSubmissionExists = errors.New("submission already exists")

type SubmissionRepository struct {
	pool *pgxpool.Pool
}

func NewSubmissionRepository(pool *pgxpool.Pool) *SubmissionRepository {
	return &SubmissionRepository{pool: pool}
}

func (r *SubmissionRepository) Create(ctx context.Context, submission *models.Submission) error {
	query := `
		INSERT INTO submissions (id, post_id, user_id, reason, offer, created_at)
		VALUES ($1, $2, $3, $4, $5, $6)
	`

	_, err := r.pool.Exec(ctx, query,
		submission.ID,
		submission.PostID,
		submission.UserID,
		submission.Reason,
		submission.Offer,
		submission.CreatedAt,
	)

	if err != nil {
		if isPgUniqueViolation(err) {
			return ErrSubmissionExists
		}
		return fmt.Errorf("failed to create submission: %w", err)
	}

	return nil
}

func (r *SubmissionRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.Submission, error) {
	query := `
		SELECT id, post_id, user_id, reason, offer, created_at
		FROM submissions
		WHERE id = $1
	`

	submission := &models.Submission{}
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&submission.ID,
		&submission.PostID,
		&submission.UserID,
		&submission.Reason,
		&submission.Offer,
		&submission.CreatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrSubmissionNotFound
		}
		return nil, fmt.Errorf("failed to get submission: %w", err)
	}

	return submission, nil
}

func (r *SubmissionRepository) GetByPostID(ctx context.Context, postID uuid.UUID) ([]models.SubmissionWithUser, error) {
	query := `
		SELECT s.id, s.post_id, s.user_id, s.reason, s.offer, s.created_at,
			   u.id as user_id, u.email, u.display_name
		FROM submissions s
		JOIN users u ON s.user_id = u.id
		WHERE s.post_id = $1
		ORDER BY s.created_at DESC
	`

	rows, err := r.pool.Query(ctx, query, postID)
	if err != nil {
		return nil, fmt.Errorf("failed to get submissions by post: %w", err)
	}
	defer rows.Close()

	var submissions []models.SubmissionWithUser
	for rows.Next() {
		var sub models.SubmissionWithUser
		err := rows.Scan(
			&sub.ID,
			&sub.PostID,
			&sub.UserID,
			&sub.Reason,
			&sub.Offer,
			&sub.CreatedAt,
			&sub.User.ID,
			&sub.User.Email,
			&sub.User.DisplayName,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan submission: %w", err)
		}
		submissions = append(submissions, sub)
	}

	if submissions == nil {
		submissions = []models.SubmissionWithUser{}
	}

	return submissions, nil
}

func (r *SubmissionRepository) GetByUserID(ctx context.Context, userID uuid.UUID) ([]models.Submission, error) {
	query := `
		SELECT id, post_id, user_id, reason, offer, created_at
		FROM submissions
		WHERE user_id = $1
		ORDER BY created_at DESC
	`

	rows, err := r.pool.Query(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get submissions by user: %w", err)
	}
	defer rows.Close()

	var submissions []models.Submission
	for rows.Next() {
		var sub models.Submission
		err := rows.Scan(
			&sub.ID,
			&sub.PostID,
			&sub.UserID,
			&sub.Reason,
			&sub.Offer,
			&sub.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan submission: %w", err)
		}
		submissions = append(submissions, sub)
	}

	if submissions == nil {
		submissions = []models.Submission{}
	}

	return submissions, nil
}

func (r *SubmissionRepository) Exists(ctx context.Context, postID, userID uuid.UUID) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM submissions WHERE post_id = $1 AND user_id = $2)`

	var exists bool
	err := r.pool.QueryRow(ctx, query, postID, userID).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("failed to check submission exists: %w", err)
	}

	return exists, nil
}

func (r *SubmissionRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM submissions WHERE id = $1`

	result, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete submission: %w", err)
	}

	if result.RowsAffected() == 0 {
		return ErrSubmissionNotFound
	}

	return nil
}

func (r *SubmissionRepository) CountByPostID(ctx context.Context, postID uuid.UUID) (int, error) {
	query := `SELECT COUNT(*) FROM submissions WHERE post_id = $1`

	var count int
	err := r.pool.QueryRow(ctx, query, postID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count submissions: %w", err)
	}

	return count, nil
}
