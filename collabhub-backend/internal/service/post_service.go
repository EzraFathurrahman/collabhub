package service

import (
	"context"
	"errors"
	"log"
	"math"
	"time"

	"github.com/collabhub/backend/internal/models"
	"github.com/collabhub/backend/internal/repository"
	"github.com/google/uuid"
)

var ErrNotPostOwner = errors.New("not the post owner")
var ErrCannotJoinOwnPost = errors.New("cannot join your own post")

type PostService struct {
	postRepo *repository.PostRepository
	tagRepo  *repository.TagRepository
	aiSvc    *AIService
}

func NewPostService(postRepo *repository.PostRepository, tagRepo *repository.TagRepository, aiSvc *AIService) *PostService {
	return &PostService{
		postRepo: postRepo,
		tagRepo:  tagRepo,
		aiSvc:    aiSvc,
	}
}

func (s *PostService) Create(ctx context.Context, creatorID uuid.UUID, req *models.CreatePostRequest) (*models.PostWithDetails, error) {
	now := time.Now()
	post := &models.Post{
		ID:                uuid.New(),
		CreatorID:         creatorID,
		Title:             req.Title,
		Description:       req.Description,
		IsAnonymous:       req.IsAnonymous,
		AliasName:         req.AliasName,
		TeamSize:          req.TeamSize,
		CommunicationLink: req.CommunicationLink,
		Status:            models.PostStatusActive,
		CreatedAt:         now,
		UpdatedAt:         now,
		ExpiresAt:         now.Add(30 * 24 * time.Hour), // 30 days
	}

	// Generate embedding asynchronously - DISABLED (requires pgvector)
	// go func() {
	// 	bgCtx := context.Background()
	// 	text := s.aiSvc.GeneratePostEmbeddingText(req.Title, req.Description)
	// 	embedding, err := s.aiSvc.GenerateEmbedding(bgCtx, text)
	// 	if err != nil {
	// 		log.Printf("Failed to generate embedding for post %s: %v", post.ID, err)
	// 		return
	// 	}
	// 	if err := s.postRepo.UpdateEmbedding(bgCtx, post.ID, *embedding); err != nil {
	// 		log.Printf("Failed to save embedding for post %s: %v", post.ID, err)
	// 	}
	// }()

	// Create post
	if err := s.postRepo.Create(ctx, post); err != nil {
		return nil, err
	}

	// Process tags
	var tagIDs []uuid.UUID
	var tags []models.Tag
	for _, tagName := range req.Tags {
		tag, err := s.tagRepo.GetOrCreate(ctx, tagName)
		if err != nil {
			log.Printf("Failed to create tag %s: %v", tagName, err)
			continue
		}
		tagIDs = append(tagIDs, tag.ID)
		tags = append(tags, *tag)
	}

	// Add tags to post
	if err := s.postRepo.AddTags(ctx, post.ID, tagIDs); err != nil {
		log.Printf("Failed to add tags to post %s: %v", post.ID, err)
	}

	return &models.PostWithDetails{
		Post:            *post,
		Tags:            tags,
		SubmissionCount: 0,
	}, nil
}

func (s *PostService) GetByID(ctx context.Context, id uuid.UUID) (*models.PostWithDetails, error) {
	return s.postRepo.GetWithDetails(ctx, id)
}

func (s *PostService) List(ctx context.Context, params models.PostListParams) (*models.PostListResponse, error) {
	// Set defaults
	if params.Page < 1 {
		params.Page = 1
	}
	if params.Limit < 1 || params.Limit > 50 {
		params.Limit = 10
	}

	posts, total, err := s.postRepo.List(ctx, params)
	if err != nil {
		return nil, err
	}

	var postResponses []models.PostResponse
	for _, post := range posts {
		postResponses = append(postResponses, post.ToResponse(false))
	}

	if postResponses == nil {
		postResponses = []models.PostResponse{}
	}

	totalPages := int(math.Ceil(float64(total) / float64(params.Limit)))

	return &models.PostListResponse{
		Posts: postResponses,
		Pagination: models.Pagination{
			Page:       params.Page,
			Limit:      params.Limit,
			Total:      total,
			TotalPages: totalPages,
		},
	}, nil
}

func (s *PostService) GetMyActive(ctx context.Context, userID uuid.UUID) ([]models.PostResponse, error) {
	posts, err := s.postRepo.GetByCreator(ctx, userID, models.PostStatusActive)
	if err != nil {
		return nil, err
	}

	var responses []models.PostResponse
	for _, post := range posts {
		responses = append(responses, post.ToResponse(true))
	}

	if responses == nil {
		responses = []models.PostResponse{}
	}

	return responses, nil
}

func (s *PostService) GetMyExpired(ctx context.Context, userID uuid.UUID) ([]models.PostResponse, error) {
	posts, err := s.postRepo.GetByCreator(ctx, userID, models.PostStatusExpired)
	if err != nil {
		return nil, err
	}

	var responses []models.PostResponse
	for _, post := range posts {
		responses = append(responses, post.ToResponse(true))
	}

	if responses == nil {
		responses = []models.PostResponse{}
	}

	return responses, nil
}

func (s *PostService) Update(ctx context.Context, postID uuid.UUID, userID uuid.UUID, req *models.UpdatePostRequest) (*models.PostWithDetails, error) {
	// Get existing post
	post, err := s.postRepo.GetByID(ctx, postID)
	if err != nil {
		return nil, err
	}

	// Check ownership
	if post.CreatorID != userID {
		return nil, ErrNotPostOwner
	}

	// Update fields
	if req.Title != nil {
		post.Title = *req.Title
	}
	if req.Description != nil {
		post.Description = *req.Description
	}
	if req.IsAnonymous != nil {
		post.IsAnonymous = *req.IsAnonymous
	}
	if req.AliasName != nil {
		post.AliasName = req.AliasName
	}
	if req.TeamSize != nil {
		post.TeamSize = req.TeamSize
	}
	if req.CommunicationLink != nil {
		post.CommunicationLink = *req.CommunicationLink
	}

	// Update embedding if title or description changed - DISABLED (requires pgvector)
	// if needsNewEmbedding {
	// 	go func() {
	// 		bgCtx := context.Background()
	// 		text := s.aiSvc.GeneratePostEmbeddingText(post.Title, post.Description)
	// 		embedding, err := s.aiSvc.GenerateEmbedding(bgCtx, text)
	// 		if err != nil {
	// 			log.Printf("Failed to regenerate embedding for post %s: %v", post.ID, err)
	// 			return
	// 		}
	// 		if err := s.postRepo.UpdateEmbedding(bgCtx, post.ID, *embedding); err != nil {
	// 			log.Printf("Failed to save embedding for post %s: %v", post.ID, err)
	// 		}
	// 	}()
	// }

	// Update post
	if err := s.postRepo.Update(ctx, post); err != nil {
		return nil, err
	}

	// Update tags if provided
	if req.Tags != nil {
		// Remove existing tags
		if err := s.postRepo.RemoveTags(ctx, postID); err != nil {
			log.Printf("Failed to remove tags from post %s: %v", postID, err)
		}

		// Add new tags
		var tagIDs []uuid.UUID
		for _, tagName := range req.Tags {
			tag, err := s.tagRepo.GetOrCreate(ctx, tagName)
			if err != nil {
				log.Printf("Failed to create tag %s: %v", tagName, err)
				continue
			}
			tagIDs = append(tagIDs, tag.ID)
		}

		if err := s.postRepo.AddTags(ctx, postID, tagIDs); err != nil {
			log.Printf("Failed to add tags to post %s: %v", postID, err)
		}
	}

	return s.postRepo.GetWithDetails(ctx, postID)
}

func (s *PostService) Delete(ctx context.Context, postID uuid.UUID, userID uuid.UUID) error {
	// Get existing post
	post, err := s.postRepo.GetByID(ctx, postID)
	if err != nil {
		return err
	}

	// Check ownership
	if post.CreatorID != userID {
		return ErrNotPostOwner
	}

	return s.postRepo.Delete(ctx, postID)
}

func (s *PostService) Revive(ctx context.Context, postID uuid.UUID, userID uuid.UUID) (*models.PostWithDetails, error) {
	// Get existing post
	post, err := s.postRepo.GetByID(ctx, postID)
	if err != nil {
		return nil, err
	}

	// Check ownership
	if post.CreatorID != userID {
		return nil, ErrNotPostOwner
	}

	// Revive post
	if err := s.postRepo.Revive(ctx, postID); err != nil {
		return nil, err
	}

	return s.postRepo.GetWithDetails(ctx, postID)
}

func (s *PostService) GetSimilar(ctx context.Context, postID uuid.UUID, limit int) (*models.SimilarPostsResponse, error) {
	// DISABLED: Requires pgvector extension
	// Return empty similar posts for now
	return &models.SimilarPostsResponse{SimilarPosts: []models.SimilarPost{}}, nil

	/*
		if limit < 1 || limit > 10 {
			limit = 5
		}

		// Get the post with embedding
		post, err := s.postRepo.GetByID(ctx, postID)
		if err != nil {
			return nil, err
		}

		// If no embedding, try to generate one
		if post.Embedding == nil {
			text := s.aiSvc.GeneratePostEmbeddingText(post.Title, post.Description)
			embedding, err := s.aiSvc.GenerateEmbedding(ctx, text)
			if err != nil {
				return &models.SimilarPostsResponse{SimilarPosts: []models.SimilarPost{}}, nil
			}
			post.Embedding = embedding
			_ = s.postRepo.UpdateEmbedding(ctx, postID, *embedding)
		}

		// Find similar posts
		similarPosts, err := s.postRepo.FindSimilar(ctx, postID, *post.Embedding, limit)
		if err != nil {
			return nil, err
		}

		if similarPosts == nil {
			similarPosts = []models.SimilarPost{}
		}

		return &models.SimilarPostsResponse{SimilarPosts: similarPosts}, nil
	*/
}

func (s *PostService) IsOwner(ctx context.Context, postID uuid.UUID, userID uuid.UUID) (bool, error) {
	post, err := s.postRepo.GetByID(ctx, postID)
	if err != nil {
		return false, err
	}
	return post.CreatorID == userID, nil
}

func (s *PostService) GetCommunicationLink(ctx context.Context, postID uuid.UUID) (string, error) {
	post, err := s.postRepo.GetByID(ctx, postID)
	if err != nil {
		return "", err
	}
	return post.CommunicationLink, nil
}
