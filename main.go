package main

import (
	"log"
	"os"

	"budi/config"
	"budi/handlers"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/joho/godotenv"
)

func main() {
	// Load environment variables from .env file
	err := godotenv.Load()
	if err != nil {
		log.Println("Warning: .env file not found, using system environment variables")
	}

	// Connect to database
	config.ConnectDB()

	// Create Fiber app
	app := fiber.New(fiber.Config{
		ErrorHandler: func(c *fiber.Ctx, err error) error {
			code := fiber.StatusInternalServerError
			if e, ok := err.(*fiber.Error); ok {
				code = e.Code
			}
			return c.Status(code).JSON(fiber.Map{
				"error": err.Error(),
			})
		},
	})

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New())

	// Routes
	api := app.Group("/api/v1")

	// Product routes
	products := api.Group("/products")
	products.Get("/", handlers.GetProducts)         // GET /api/v1/products
	products.Get("/:id", handlers.GetProduct)       // GET /api/v1/products/:id
	products.Post("/", handlers.CreateProduct)      // POST /api/v1/products
	products.Put("/:id", handlers.UpdateProduct)    // PUT /api/v1/products/:id
	products.Delete("/:id", handlers.DeleteProduct) // DELETE /api/v1/products/:id

	// Health check endpoint
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status":  "ok",
			"message": "Server is running",
		})
	})

	// Get port from environment variable (for production deployment)
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}

	// Start server
	log.Printf("Server starting on port %s...", port)
	log.Fatal(app.Listen(":" + port))
}
