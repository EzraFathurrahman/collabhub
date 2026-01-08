package service

import (
	"context"

	"github.com/collabhub/backend/internal/models"
	"github.com/collabhub/backend/internal/repository"
)

type TagService struct {
	tagRepo *repository.TagRepository
	aiSvc   *AIService
}

func NewTagService(tagRepo *repository.TagRepository, aiSvc *AIService) *TagService {
	return &TagService{
		tagRepo: tagRepo,
		aiSvc:   aiSvc,
	}
}

func (s *TagService) List(ctx context.Context) ([]models.Tag, error) {
	return s.tagRepo.List(ctx)
}

func (s *TagService) GetPopular(ctx context.Context, limit int) ([]models.Tag, error) {
	if limit < 1 || limit > 50 {
		limit = 20
	}
	return s.tagRepo.GetPopular(ctx, limit)
}

func (s *TagService) SuggestTags(ctx context.Context, description string) ([]string, error) {
	return s.aiSvc.SuggestTags(ctx, description)
}
