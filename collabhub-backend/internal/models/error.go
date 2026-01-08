package models

import (
	"encoding/json"
	"net/http"
)

type ErrorCode string

const (
	ErrorCodeUnauthorized    ErrorCode = "UNAUTHORIZED"
	ErrorCodeForbidden       ErrorCode = "FORBIDDEN"
	ErrorCodeNotFound        ErrorCode = "NOT_FOUND"
	ErrorCodeValidationError ErrorCode = "VALIDATION_ERROR"
	ErrorCodeConflict        ErrorCode = "CONFLICT"
	ErrorCodeInternalError   ErrorCode = "INTERNAL_ERROR"
	ErrorCodeBadRequest      ErrorCode = "BAD_REQUEST"
)

type APIError struct {
	Code    ErrorCode         `json:"code"`
	Message string            `json:"message"`
	Details map[string]string `json:"details,omitempty"`
}

type ErrorResponse struct {
	Error APIError `json:"error"`
}

func NewAPIError(code ErrorCode, message string, details map[string]string) *ErrorResponse {
	return &ErrorResponse{
		Error: APIError{
			Code:    code,
			Message: message,
			Details: details,
		},
	}
}

func (e *ErrorResponse) Write(w http.ResponseWriter, statusCode int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	json.NewEncoder(w).Encode(e)
}

// Common error responses
func ErrUnauthorized(message string) *ErrorResponse {
	if message == "" {
		message = "Unauthorized access"
	}
	return NewAPIError(ErrorCodeUnauthorized, message, nil)
}

func ErrForbidden(message string) *ErrorResponse {
	if message == "" {
		message = "Access forbidden"
	}
	return NewAPIError(ErrorCodeForbidden, message, nil)
}

func ErrNotFound(message string) *ErrorResponse {
	if message == "" {
		message = "Resource not found"
	}
	return NewAPIError(ErrorCodeNotFound, message, nil)
}

func ErrValidation(message string, details map[string]string) *ErrorResponse {
	if message == "" {
		message = "Validation error"
	}
	return NewAPIError(ErrorCodeValidationError, message, details)
}

func ErrConflict(message string) *ErrorResponse {
	if message == "" {
		message = "Resource already exists"
	}
	return NewAPIError(ErrorCodeConflict, message, nil)
}

func ErrInternal(message string) *ErrorResponse {
	if message == "" {
		message = "Internal server error"
	}
	return NewAPIError(ErrorCodeInternalError, message, nil)
}

func ErrBadRequest(message string) *ErrorResponse {
	if message == "" {
		message = "Bad request"
	}
	return NewAPIError(ErrorCodeBadRequest, message, nil)
}
