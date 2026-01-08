package handler

import (
	"encoding/json"
	"net/http"

	"github.com/collabhub/backend/internal/middleware"
	"github.com/collabhub/backend/internal/models"
	"github.com/collabhub/backend/internal/repository"
	"github.com/collabhub/backend/internal/service"
	"github.com/collabhub/backend/internal/utils"
)

type AuthHandler struct {
	authService *service.AuthService
}

func NewAuthHandler(authService *service.AuthService) *AuthHandler {
	return &AuthHandler{authService: authService}
}

// Register handles user registration
func (h *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
	var req models.RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		models.ErrBadRequest("Invalid request body").Write(w, http.StatusBadRequest)
		return
	}

	// Validate request
	if errors := utils.ValidateStruct(&req); errors != nil {
		models.ErrValidation("Invalid input data", errors).Write(w, http.StatusBadRequest)
		return
	}

	// Register user
	response, err := h.authService.Register(r.Context(), &req)
	if err != nil {
		if err == repository.ErrEmailExists {
			models.ErrConflict("Email already registered").Write(w, http.StatusConflict)
			return
		}
		models.ErrInternal("Failed to register user").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(response)
}

// Login handles user login
func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req models.LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		models.ErrBadRequest("Invalid request body").Write(w, http.StatusBadRequest)
		return
	}

	// Validate request
	if errors := utils.ValidateStruct(&req); errors != nil {
		models.ErrValidation("Invalid input data", errors).Write(w, http.StatusBadRequest)
		return
	}

	// Login user
	response, err := h.authService.Login(r.Context(), &req)
	if err != nil {
		if err == service.ErrInvalidCredentials {
			models.ErrUnauthorized("Invalid email or password").Write(w, http.StatusUnauthorized)
			return
		}
		models.ErrInternal("Failed to login").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// Refresh handles token refresh
func (h *AuthHandler) Refresh(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Token string `json:"token"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		models.ErrBadRequest("Invalid request body").Write(w, http.StatusBadRequest)
		return
	}

	if req.Token == "" {
		models.ErrBadRequest("Token is required").Write(w, http.StatusBadRequest)
		return
	}

	newToken, err := h.authService.RefreshToken(r.Context(), req.Token)
	if err != nil {
		models.ErrUnauthorized("Invalid or expired token").Write(w, http.StatusUnauthorized)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"token": newToken})
}

// Me returns the current user info
func (h *AuthHandler) Me(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		models.ErrUnauthorized("").Write(w, http.StatusUnauthorized)
		return
	}

	user, err := h.authService.GetCurrentUser(r.Context(), userID)
	if err != nil {
		models.ErrInternal("Failed to get user info").Write(w, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"user": user})
}
