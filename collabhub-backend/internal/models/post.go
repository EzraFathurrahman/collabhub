package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/pgvector/pgvector-go"
)

type PostStatus string

const (
	PostStatusActive   PostStatus = "active"
	PostStatusExpired  PostStatus = "expired"
	PostStatusArchived PostStatus = "archived"
)

type Post struct {
	ID                uuid.UUID        `json:"id"`
	CreatorID         uuid.UUID        `json:"creator_id"`
	Title             string           `json:"title"`
	Description       string           `json:"description"`
	IsAnonymous       bool             `json:"is_anonymous"`
	AliasName         *string          `json:"alias_name,omitempty"`
	TeamSize          *int             `json:"team_size,omitempty"`
	CommunicationLink string           `json:"communication_link"`
	Status            PostStatus       `json:"status"`
	Embedding         *pgvector.Vector `json:"-"`
	CreatedAt         time.Time        `json:"created_at"`
	UpdatedAt         time.Time        `json:"updated_at"`
	ExpiresAt         time.Time        `json:"expires_at"`
}

type PostWithDetails struct {
	Post
	Creator         *UserResponse `json:"creator,omitempty"`
	Tags            []Tag         `json:"tags"`
	SubmissionCount int           `json:"submission_count"`
}

type PostResponse struct {
	ID                uuid.UUID     `json:"id"`
	Title             string        `json:"title"`
	Description       string        `json:"description"`
	Creator           *UserResponse `json:"creator,omitempty"`
	IsAnonymous       bool          `json:"is_anonymous"`
	AliasName         *string       `json:"alias_name,omitempty"`
	TeamSize          *int          `json:"team_size,omitempty"`
	CommunicationLink string        `json:"communication_link,omitempty"`
	Tags              []Tag         `json:"tags"`
	Status            PostStatus    `json:"status"`
	SubmissionCount   int           `json:"submission_count"`
	CreatedAt         time.Time     `json:"created_at"`
	ExpiresAt         time.Time     `json:"expires_at"`
}

type CreatePostRequest struct {
	Title             string   `json:"title" validate:"required,min=5,max=255"`
	Description       string   `json:"description" validate:"required,min=50,max=5000"`
	IsAnonymous       bool     `json:"is_anonymous"`
	AliasName         *string  `json:"alias_name,omitempty" validate:"omitempty,min=1,max=100"`
	TeamSize          *int     `json:"team_size,omitempty" validate:"omitempty,min=1,max=20"`
	CommunicationLink string   `json:"communication_link" validate:"required,url,max=500"`
	Tags              []string `json:"tags" validate:"required,min=1,max=10,dive,min=2,max=50"`
}

type UpdatePostRequest struct {
	Title             *string  `json:"title,omitempty" validate:"omitempty,min=5,max=255"`
	Description       *string  `json:"description,omitempty" validate:"omitempty,min=50,max=5000"`
	IsAnonymous       *bool    `json:"is_anonymous,omitempty"`
	AliasName         *string  `json:"alias_name,omitempty" validate:"omitempty,min=1,max=100"`
	TeamSize          *int     `json:"team_size,omitempty" validate:"omitempty,min=1,max=20"`
	CommunicationLink *string  `json:"communication_link,omitempty" validate:"omitempty,url,max=500"`
	Tags              []string `json:"tags,omitempty" validate:"omitempty,min=1,max=10,dive,min=2,max=50"`
}

type PostListParams struct {
	Tags   []string
	Status *PostStatus
	Page   int
	Limit  int
}

type PostListResponse struct {
	Posts      []PostResponse `json:"posts"`
	Pagination Pagination     `json:"pagination"`
}

type Pagination struct {
	Page       int `json:"page"`
	Limit      int `json:"limit"`
	Total      int `json:"total"`
	TotalPages int `json:"total_pages"`
}

type SimilarPost struct {
	PostResponse
	SimilarityScore float64 `json:"similarity_score"`
}

type SimilarPostsResponse struct {
	SimilarPosts []SimilarPost `json:"similar_posts"`
}

func (p *PostWithDetails) ToResponse(showLink bool) PostResponse {
	resp := PostResponse{
		ID:              p.ID,
		Title:           p.Title,
		Description:     p.Description,
		IsAnonymous:     p.IsAnonymous,
		AliasName:       p.AliasName,
		TeamSize:        p.TeamSize,
		Tags:            p.Tags,
		Status:          p.Status,
		SubmissionCount: p.SubmissionCount,
		CreatedAt:       p.CreatedAt,
		ExpiresAt:       p.ExpiresAt,
	}

	if !p.IsAnonymous && p.Creator != nil {
		resp.Creator = p.Creator
	}

	if showLink {
		resp.CommunicationLink = p.CommunicationLink
	}

	return resp
}
