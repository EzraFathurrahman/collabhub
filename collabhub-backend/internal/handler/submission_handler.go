package handler

import (
	"encoding/json"
	"net/http"

	"github.com/collabhub/backend/internal/middleware"
	"github.com/collabhub/backend/internal/models"
	"github.com/collabhub/backend/internal/repository"
	"github.com/collabhub/backend/internal/service"
	"github.com/collabhub/backend/internal/utils"
	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type SubmissionHandler struct {
	submissionService *service.SubmissionService
}

func NewSubmissionHandler(submissionService *service.SubmissionService) *SubmissionHandler {
	return &SubmissionHandler{submissionService: submissionService}
}

// Create creates a new submission (join request)
func (h *SubmissionHandler) Create(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	postIDStr := chi.URLParam(r, "id")
	postID, err := uuid.Parse(postIDStr)
	if err != nil {
		models.ErrBadRequest("Invalid post ID").Write(w, http.StatusBadRequest)
		return
	}

	var req models.CreateSubmissionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		models.ErrBadRequest("Invalid request body").Write(w, http.StatusBadRequest)
		return
	}

	// Validate request
	if errors := utils.ValidateStruct(&req); errors != nil {
		models.ErrValidation("Invalid input data", errors).Write(w, http.StatusBadRequest)
		return
	}

	response, err := h.submissionService.Create(r.Context(), postID, userID, &req)
	if err != nil {
		if err == repository.ErrPostNotFound {
			models.ErrNotFound("Post not found").Write(w, http.StatusNotFound)
			return
		}
		if err == repository.ErrSubmissionExists {
			models.ErrConflict("You have already submitted a join request for this project").Write(w, http.StatusConflict)
			return
		}
		if err == service.ErrCannotJoinOwnPost {
			models.ErrBadRequest("You cannot join your own project").Write(w, http.StatusBadRequest)
			return
		}
		models.ErrInternal("Failed to submit join request").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(response)
}

// List returns all submissions for a post
func (h *SubmissionHandler) List(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	postIDStr := chi.URLParam(r, "id")
	postID, err := uuid.Parse(postIDStr)
	if err != nil {
		models.ErrBadRequest("Invalid post ID").Write(w, http.StatusBadRequest)
		return
	}

	submissions, err := h.submissionService.GetByPostID(r.Context(), postID, userID)
	if err != nil {
		if err == repository.ErrPostNotFound {
			models.ErrNotFound("Post not found").Write(w, http.StatusNotFound)
			return
		}
		if err.Error() == "not authorized to view submissions" {
			models.ErrForbidden("You don't have permission to view submissions for this post").Write(w, http.StatusForbidden)
			return
		}
		models.ErrInternal("Failed to get submissions").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(models.SubmissionListResponse{Submissions: submissions})
}
