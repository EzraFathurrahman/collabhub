package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/collabhub/backend/internal/config"
	"github.com/collabhub/backend/internal/database"
	"github.com/collabhub/backend/internal/handler"
	"github.com/collabhub/backend/internal/middleware"
	"github.com/collabhub/backend/internal/repository"
	"github.com/collabhub/backend/internal/service"
	"github.com/collabhub/backend/internal/utils"
	"github.com/collabhub/backend/pkg/gemini"
	"github.com/go-chi/chi/v5"
)

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	// Connect to database
	db, err := database.New(cfg.Database)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Run migrations
	ctx := context.Background()
	if err := db.RunMigrations(ctx); err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}
	log.Println("Database migrations completed")

	// Initialize repositories
	userRepo := repository.NewUserRepository(db.Pool)
	postRepo := repository.NewPostRepository(db.Pool)
	tagRepo := repository.NewTagRepository(db.Pool)
	submissionRepo := repository.NewSubmissionRepository(db.Pool)

	// Initialize utilities
	jwtManager := utils.NewJWTManager(cfg.JWT.Secret, cfg.JWT.Expiry)
	geminiClient := gemini.NewClient(cfg.Gemini.APIKey)

	// Initialize services
	authService := service.NewAuthService(userRepo, jwtManager)
	aiService := service.NewAIService(geminiClient)
	postService := service.NewPostService(postRepo, tagRepo, aiService)
	tagService := service.NewTagService(tagRepo, aiService)
	submissionService := service.NewSubmissionService(submissionRepo, postRepo)

	// Initialize handlers
	authHandler := handler.NewAuthHandler(authService)
	postHandler := handler.NewPostHandler(postService)
	tagHandler := handler.NewTagHandler(tagService)
	submissionHandler := handler.NewSubmissionHandler(submissionService)

	// Initialize middleware
	authMiddleware := middleware.NewAuthMiddleware(jwtManager)
	corsMiddleware := middleware.NewCORSMiddleware(cfg.CORS.AllowedOrigins)

	// Create router
	r := chi.NewRouter()

	// Apply global middleware
	r.Use(corsMiddleware.Handler)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	// Health check
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	// API routes
	r.Route("/api/v1", func(r chi.Router) {
		// Auth routes
		r.Route("/auth", func(r chi.Router) {
			r.Post("/register", authHandler.Register)
			r.Post("/login", authHandler.Login)
			r.Post("/refresh", authHandler.Refresh)
			r.With(authMiddleware.RequireAuth).Get("/me", authHandler.Me)
		})

		// Post routes
		r.Route("/posts", func(r chi.Router) {
			// Public routes
			r.With(authMiddleware.OptionalAuth).Get("/", postHandler.List)
			r.With(authMiddleware.OptionalAuth).Get("/{id}", postHandler.Get)
			r.Get("/{id}/similar", postHandler.GetSimilar)

			// Protected routes
			r.Group(func(r chi.Router) {
				r.Use(authMiddleware.RequireAuth)
				r.Post("/", postHandler.Create)
				r.Put("/{id}", postHandler.Update)
				r.Delete("/{id}", postHandler.Delete)
				r.Post("/{id}/revive", postHandler.Revive)

				// My posts
				r.Get("/my/active", postHandler.MyActive)
				r.Get("/my/expired", postHandler.MyExpired)

				// Submissions
				r.Post("/{id}/submissions", submissionHandler.Create)
				r.Get("/{id}/submissions", submissionHandler.List)
			})
		})

		// Tag routes
		r.Route("/tags", func(r chi.Router) {
			r.Get("/", tagHandler.List)
			r.Post("/suggest", tagHandler.Suggest)
		})
	})

	// Start background job for expiring posts
	go func() {
		ticker := time.NewTicker(1 * time.Hour)
		defer ticker.Stop()

		for {
			<-ticker.C
			count, err := db.ExpireOldPosts(context.Background())
			if err != nil {
				log.Printf("Failed to expire posts: %v", err)
			} else if count > 0 {
				log.Printf("Expired %d posts", count)
			}
		}
	}()

	// Create HTTP server
	server := &http.Server{
		Addr:         ":" + cfg.Server.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Start server in a goroutine
	go func() {
		log.Printf("Starting server on port %s", cfg.Server.Port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// Wait for interrupt signal
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down server...")

	// Graceful shutdown
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Fatalf("Failed to shutdown server: %v", err)
	}

	log.Println("Server stopped")
}
