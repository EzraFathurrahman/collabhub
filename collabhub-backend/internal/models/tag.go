package models

import (
	"time"

	"github.com/google/uuid"
)

type Tag struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at,omitempty"`
}

type TagSuggestRequest struct {
	Description string `json:"description" validate:"required,min=50,max=5000"`
}

type TagSuggestResponse struct {
	SuggestedTags []string `json:"suggested_tags"`
}

type TagListResponse struct {
	Tags []Tag `json:"tags"`
}
