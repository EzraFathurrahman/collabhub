package models

import (
	"time"

	"github.com/google/uuid"
)

type Submission struct {
	ID        uuid.UUID `json:"id"`
	PostID    uuid.UUID `json:"post_id"`
	UserID    uuid.UUID `json:"user_id"`
	Reason    string    `json:"reason"`
	Offer     string    `json:"offer"`
	CreatedAt time.Time `json:"created_at"`
}

type SubmissionWithUser struct {
	Submission
	User UserResponse `json:"user"`
}

type CreateSubmissionRequest struct {
	Reason string `json:"reason" validate:"required,min=10,max=1000"`
	Offer  string `json:"offer" validate:"required,min=10,max=1000"`
}

type SubmissionResponse struct {
	ID                uuid.UUID `json:"id"`
	CommunicationLink string    `json:"communication_link"`
	Message           string    `json:"message"`
	CreatedAt         time.Time `json:"created_at"`
}

type SubmissionListResponse struct {
	Submissions []SubmissionWithUser `json:"submissions"`
}
