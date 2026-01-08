package handler

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/collabhub/backend/internal/middleware"
	"github.com/collabhub/backend/internal/models"
	"github.com/collabhub/backend/internal/repository"
	"github.com/collabhub/backend/internal/service"
	"github.com/collabhub/backend/internal/utils"
	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type PostHandler struct {
	postService *service.PostService
}

func NewPostHandler(postService *service.PostService) *PostHandler {
	return &PostHandler{postService: postService}
}

// List returns a paginated list of posts
func (h *PostHandler) List(w http.ResponseWriter, r *http.Request) {
	params := models.PostListParams{
		Page:  1,
		Limit: 10,
	}

	// Parse query parameters
	if page := r.URL.Query().Get("page"); page != "" {
		if p, err := strconv.Atoi(page); err == nil && p > 0 {
			params.Page = p
		}
	}

	if limit := r.URL.Query().Get("limit"); limit != "" {
		if l, err := strconv.Atoi(limit); err == nil && l > 0 && l <= 50 {
			params.Limit = l
		}
	}

	if tags := r.URL.Query().Get("tags"); tags != "" {
		params.Tags = strings.Split(tags, ",")
	}

	if status := r.URL.Query().Get("status"); status != "" {
		s := models.PostStatus(status)
		params.Status = &s
	}

	response, err := h.postService.List(r.Context(), params)
	if err != nil {
		models.ErrInternal("Failed to list posts").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// Get returns a single post by ID
func (h *PostHandler) Get(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		models.ErrBadRequest("Invalid post ID").Write(w, http.StatusBadRequest)
		return
	}

	post, err := h.postService.GetByID(r.Context(), id)
	if err != nil {
		if err == repository.ErrPostNotFound {
			models.ErrNotFound("Post not found").Write(w, http.StatusNotFound)
			return
		}
		models.ErrInternal("Failed to get post").Write(w, http.StatusInternalServerError)
		return
	}

	// Check if current user is owner or has submitted
	showLink := false
	userID, ok := middleware.GetUserID(r.Context())
	if ok {
		showLink = post.CreatorID == userID
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(post.ToResponse(showLink))
}

// Create creates a new post
func (h *PostHandler) Create(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	var req models.CreatePostRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		models.ErrBadRequest("Invalid request body").Write(w, http.StatusBadRequest)
		return
	}

	// Validate request
	if errors := utils.ValidateStruct(&req); errors != nil {
		models.ErrValidation("Invalid input data", errors).Write(w, http.StatusBadRequest)
		return
	}

	post, err := h.postService.Create(r.Context(), userID, &req)
	if err != nil {
		models.ErrInternal("Failed to create post").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(post.ToResponse(true))
}

// Update updates an existing post
func (h *PostHandler) Update(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		models.ErrBadRequest("Invalid post ID").Write(w, http.StatusBadRequest)
		return
	}

	var req models.UpdatePostRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		models.ErrBadRequest("Invalid request body").Write(w, http.StatusBadRequest)
		return
	}

	// Validate request
	if errors := utils.ValidateStruct(&req); errors != nil {
		models.ErrValidation("Invalid input data", errors).Write(w, http.StatusBadRequest)
		return
	}

	post, err := h.postService.Update(r.Context(), id, userID, &req)
	if err != nil {
		if err == repository.ErrPostNotFound {
			models.ErrNotFound("Post not found").Write(w, http.StatusNotFound)
			return
		}
		if err == service.ErrNotPostOwner {
			models.ErrForbidden("You don't have permission to update this post").Write(w, http.StatusForbidden)
			return
		}
		models.ErrInternal("Failed to update post").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(post.ToResponse(true))
}

// Delete deletes a post
func (h *PostHandler) Delete(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		models.ErrBadRequest("Invalid post ID").Write(w, http.StatusBadRequest)
		return
	}

	err = h.postService.Delete(r.Context(), id, userID)
	if err != nil {
		if err == repository.ErrPostNotFound {
			models.ErrNotFound("Post not found").Write(w, http.StatusNotFound)
			return
		}
		if err == service.ErrNotPostOwner {
			models.ErrForbidden("You don't have permission to delete this post").Write(w, http.StatusForbidden)
			return
		}
		models.ErrInternal("Failed to delete post").Write(w, http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// Revive revives an expired post
func (h *PostHandler) Revive(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		models.ErrBadRequest("Invalid post ID").Write(w, http.StatusBadRequest)
		return
	}

	post, err := h.postService.Revive(r.Context(), id, userID)
	if err != nil {
		if err == repository.ErrPostNotFound {
			models.ErrNotFound("Post not found").Write(w, http.StatusNotFound)
			return
		}
		if err == service.ErrNotPostOwner {
			models.ErrForbidden("You don't have permission to revive this post").Write(w, http.StatusForbidden)
			return
		}
		models.ErrInternal("Failed to revive post").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(post.ToResponse(true))
}

// GetSimilar returns similar posts
func (h *PostHandler) GetSimilar(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		models.ErrBadRequest("Invalid post ID").Write(w, http.StatusBadRequest)
		return
	}

	limit := 5
	if l := r.URL.Query().Get("limit"); l != "" {
		if parsed, err := strconv.Atoi(l); err == nil && parsed > 0 && parsed <= 10 {
			limit = parsed
		}
	}

	response, err := h.postService.GetSimilar(r.Context(), id, limit)
	if err != nil {
		if err == repository.ErrPostNotFound {
			models.ErrNotFound("Post not found").Write(w, http.StatusNotFound)
			return
		}
		models.ErrInternal("Failed to get similar posts").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// MyActive returns the current user's active posts
func (h *PostHandler) MyActive(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	posts, err := h.postService.GetMyActive(r.Context(), userID)
	if err != nil {
		models.ErrInternal("Failed to get posts").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"posts": posts})
}

// MyExpired returns the current user's expired posts
func (h *PostHandler) MyExpired(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	posts, err := h.postService.GetMyExpired(r.Context(), userID)
	if err != nil {
		models.ErrInternal("Failed to get posts").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"posts": posts})
}
