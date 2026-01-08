package service

import (
	"context"
	"errors"
	"time"

	"github.com/collabhub/backend/internal/models"
	"github.com/collabhub/backend/internal/repository"
	"github.com/google/uuid"
)

type SubmissionService struct {
	submissionRepo *repository.SubmissionRepository
	postRepo       *repository.PostRepository
}

func NewSubmissionService(submissionRepo *repository.SubmissionRepository, postRepo *repository.PostRepository) *SubmissionService {
	return &SubmissionService{
		submissionRepo: submissionRepo,
		postRepo:       postRepo,
	}
}

func (s *SubmissionService) Create(ctx context.Context, postID uuid.UUID, userID uuid.UUID, req *models.CreateSubmissionRequest) (*models.SubmissionResponse, error) {
	// Check if post exists
	post, err := s.postRepo.GetByID(ctx, postID)
	if err != nil {
		return nil, err
	}

	// Check if user is trying to join their own post
	if post.CreatorID == userID {
		return nil, ErrCannotJoinOwnPost
	}

	// Check if already submitted
	exists, err := s.submissionRepo.Exists(ctx, postID, userID)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, repository.ErrSubmissionExists
	}

	// Create submission
	submission := &models.Submission{
		ID:        uuid.New(),
		PostID:    postID,
		UserID:    userID,
		Reason:    req.Reason,
		Offer:     req.Offer,
		CreatedAt: time.Now(),
	}

	if err := s.submissionRepo.Create(ctx, submission); err != nil {
		return nil, err
	}

	return &models.SubmissionResponse{
		ID:                submission.ID,
		CommunicationLink: post.CommunicationLink,
		Message:           "Successfully submitted! Join the team via the link above.",
		CreatedAt:         submission.CreatedAt,
	}, nil
}

func (s *SubmissionService) GetByPostID(ctx context.Context, postID uuid.UUID, userID uuid.UUID) ([]models.SubmissionWithUser, error) {
	// Check if user is the post owner
	post, err := s.postRepo.GetByID(ctx, postID)
	if err != nil {
		return nil, err
	}

	if post.CreatorID != userID {
		return nil, errors.New("not authorized to view submissions")
	}

	return s.submissionRepo.GetByPostID(ctx, postID)
}

func (s *SubmissionService) HasSubmitted(ctx context.Context, postID uuid.UUID, userID uuid.UUID) (bool, error) {
	return s.submissionRepo.Exists(ctx, postID, userID)
}
