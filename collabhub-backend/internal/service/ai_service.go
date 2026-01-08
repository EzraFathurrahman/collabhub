package service

import (
	"context"
	"log"

	"github.com/collabhub/backend/pkg/gemini"
	"github.com/pgvector/pgvector-go"
)

type AIService struct {
	client *gemini.Client
}

func NewAIService(client *gemini.Client) *AIService {
	return &AIService{client: client}
}

// GenerateEmbedding generates a vector embedding for the given text
func (s *AIService) GenerateEmbedding(ctx context.Context, text string) (*pgvector.Vector, error) {
	values, err := s.client.GenerateEmbedding(ctx, text)
	if err != nil {
		log.Printf("Failed to generate embedding: %v", err)
		return nil, err
	}

	vec := pgvector.NewVector(values)
	return &vec, nil
}

// SuggestTags suggests technology tags based on project description
func (s *AIService) SuggestTags(ctx context.Context, description string) ([]string, error) {
	tags, err := s.client.SuggestTags(ctx, description)
	if err != nil {
		log.Printf("Failed to suggest tags: %v", err)
		// Return empty tags on error, don't fail the request
		return []string{}, nil
	}

	return tags, nil
}

// GeneratePostEmbeddingText creates the text to be embedded from post data
func (s *AIService) GeneratePostEmbeddingText(title, description string) string {
	return title + "\n\n" + description
}
