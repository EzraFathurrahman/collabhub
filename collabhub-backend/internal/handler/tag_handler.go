package handler

import (
	"encoding/json"
	"net/http"

	"github.com/collabhub/backend/internal/models"
	"github.com/collabhub/backend/internal/service"
	"github.com/collabhub/backend/internal/utils"
)

type TagHandler struct {
	tagService *service.TagService
}

func NewTagHandler(tagService *service.TagService) *TagHandler {
	return &TagHandler{tagService: tagService}
}

// List returns all available tags
func (h *TagHandler) List(w http.ResponseWriter, r *http.Request) {
	tags, err := h.tagService.List(r.Context())
	if err != nil {
		models.ErrInternal("Failed to list tags").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(models.TagListResponse{Tags: tags})
}

// Suggest returns AI-powered tag suggestions
func (h *TagHandler) Suggest(w http.ResponseWriter, r *http.Request) {
	var req models.TagSuggestRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		models.ErrBadRequest("Invalid request body").Write(w, http.StatusBadRequest)
		return
	}

	// Validate request
	if errors := utils.ValidateStruct(&req); errors != nil {
		models.ErrValidation("Invalid input data", errors).Write(w, http.StatusBadRequest)
		return
	}

	tags, err := h.tagService.SuggestTags(r.Context(), req.Description)
	if err != nil {
		// Return empty suggestions on error, don't fail
		tags = []string{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(models.TagSuggestResponse{SuggestedTags: tags})
}
