package handlers

import (
	"strconv"

	"budi/config"
	"budi/models"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// GetProducts retrieves all products
func GetProducts(c *fiber.Ctx) error {
	var products []models.Product

	result := config.DB.Find(&products)
	if result.Error != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch products",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data":    products,
	})
}

// GetProduct retrieves a single product by ID
func GetProduct(c *fiber.Ctx) error {
	id, err := strconv.Atoi(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid product ID",
		})
	}

	var product models.Product
	result := config.DB.First(&product, id)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			return c.Status(404).JSON(fiber.Map{
				"error": "Product not found",
			})
		}
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch product",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data":    product,
	})
}

// CreateProduct creates a new product
func CreateProduct(c *fiber.Ctx) error {
	var req models.CreateProductRequest

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	// Basic validation
	if req.Name == "" {
		return c.Status(400).JSON(fiber.Map{
			"error": "Product name is required",
		})
	}

	if req.Price < 0 {
		return c.Status(400).JSON(fiber.Map{
			"error": "Price must be greater than or equal to 0",
		})
	}

	if req.Stock < 0 {
		return c.Status(400).JSON(fiber.Map{
			"error": "Stock must be greater than or equal to 0",
		})
	}

	product := models.Product{
		Name:        req.Name,
		Description: req.Description,
		Price:       req.Price,
		Stock:       req.Stock,
	}

	result := config.DB.Create(&product)
	if result.Error != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to create product",
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"success": true,
		"data":    product,
		"message": "Product created successfully",
	})
}

// UpdateProduct updates an existing product
func UpdateProduct(c *fiber.Ctx) error {
	id, err := strconv.Atoi(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid product ID",
		})
	}

	var req models.UpdateProductRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	var product models.Product
	result := config.DB.First(&product, id)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			return c.Status(404).JSON(fiber.Map{
				"error": "Product not found",
			})
		}
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch product",
		})
	}

	// Update fields if provided
	if req.Name != nil {
		product.Name = *req.Name
	}
	if req.Description != nil {
		product.Description = *req.Description
	}
	if req.Price != nil {
		if *req.Price < 0 {
			return c.Status(400).JSON(fiber.Map{
				"error": "Price must be greater than or equal to 0",
			})
		}
		product.Price = *req.Price
	}
	if req.Stock != nil {
		if *req.Stock < 0 {
			return c.Status(400).JSON(fiber.Map{
				"error": "Stock must be greater than or equal to 0",
			})
		}
		product.Stock = *req.Stock
	}

	result = config.DB.Save(&product)
	if result.Error != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to update product",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data":    product,
		"message": "Product updated successfully",
	})
}

// DeleteProduct deletes a product (soft delete)
func DeleteProduct(c *fiber.Ctx) error {
	id, err := strconv.Atoi(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid product ID",
		})
	}

	var product models.Product
	result := config.DB.First(&product, id)
	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			return c.Status(404).JSON(fiber.Map{
				"error": "Product not found",
			})
		}
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch product",
		})
	}

	result = config.DB.Delete(&product)
	if result.Error != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to delete product",
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Product deleted successfully",
	})
}
