import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');

// Test configuration
export const options = {
  stages: [
    { duration: '30s', target: 10 }, // Ramp up to 10 users
    { duration: '2m', target: 10 },  // Stay at 10 users
    { duration: '30s', target: 0 },  // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% of requests must complete below 2s
    http_req_failed: ['rate<0.1'],     // Error rate must be below 10%
    errors: ['rate<0.1'],              // Custom error rate must be below 10%
  },
};

// Base URL for the API
const BASE_URL = 'http://localhost:3000/api/v1';

// Global variables to store created product IDs
let createdProductIds = [];
let updatedProductIds = [];
let deletedProductIds = [];

// Helper function to generate random product data
function generateProductData() {
  const products = [
    'Laptop Gaming', 'Smartphone', 'Tablet', 'Headphones', 'Keyboard',
    'Mouse', 'Monitor', 'Webcam', 'Speaker', 'Charger', 'Cable USB',
    'Power Bank', 'Smart Watch', 'Camera', 'Printer', 'Router',
    'Hard Drive', 'SSD', 'RAM', 'Processor', 'Motherboard', 'GPU',
    'Cooler', 'Case', 'PSU', 'Microphone', 'Tripod', 'Lens',
    'Memory Card', 'Adapter', 'Hub USB', 'Stand Laptop', 'Desk Mat',
    'Lamp LED', 'Fan', 'Thermal Paste', 'Screwdriver', 'Tweezers',
    'Anti-static Wristband', 'Cleaning Kit'
  ];
  
  const descriptions = [
    'High quality product with excellent performance',
    'Latest technology with advanced features',
    'Durable and reliable for daily use',
    'Premium materials and superior build quality',
    'Innovative design with modern aesthetics',
    'Energy efficient and environmentally friendly',
    'User-friendly interface and easy setup',
    'Professional grade equipment for experts',
    'Compact and portable design',
    'Long-lasting battery life and fast charging'
  ];

  const randomProduct = products[Math.floor(Math.random() * products.length)];
  const randomDescription = descriptions[Math.floor(Math.random() * descriptions.length)];
  const randomPrice = Math.floor(Math.random() * 2000) + 50; // Price between 50-2050
  const randomStock = Math.floor(Math.random() * 100) + 1;   // Stock between 1-100

  return {
    name: `${randomProduct} ${Math.floor(Math.random() * 1000)}`,
    description: randomDescription,
    price: randomPrice,
    stock: randomStock
  };
}

// Test function for creating products
export function testCreateProducts() {
  console.log('🚀 Starting to create 100 products...');
  
  for (let i = 0; i < 100; i++) {
    const productData = generateProductData();
    
    const payload = JSON.stringify(productData);
    const params = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const response = http.post(`${BASE_URL}/products`, payload, params);
    
    const success = check(response, {
      'Create Product - Status is 201': (r) => r.status === 201,
      'Create Product - Response has success field': (r) => JSON.parse(r.body).success === true,
      'Create Product - Response has data field': (r) => JSON.parse(r.body).data !== undefined,
    });

    if (success) {
      const responseData = JSON.parse(response.body);
      createdProductIds.push(responseData.data.id);
      console.log(`✅ Created product ${i + 1}/100: ${productData.name} (ID: ${responseData.data.id})`);
    } else {
      console.log(`❌ Failed to create product ${i + 1}/100: ${productData.name}`);
      errorRate.add(1);
    }

    // Small delay between requests
    sleep(0.1);
  }
  
  console.log(`📊 Created ${createdProductIds.length} products successfully`);
}

// Test function for updating products
export function testUpdateProducts() {
  console.log('🔄 Starting to update 20 products...');
  
  if (createdProductIds.length < 20) {
    console.log('❌ Not enough products to update. Need at least 20 products.');
    return;
  }

  for (let i = 0; i < 20; i++) {
    const productId = createdProductIds[i];
    const updateData = {
      name: `Updated ${generateProductData().name}`,
      price: Math.floor(Math.random() * 3000) + 100,
      stock: Math.floor(Math.random() * 50) + 1
    };
    
    const payload = JSON.stringify(updateData);
    const params = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const response = http.put(`${BASE_URL}/products/${productId}`, payload, params);
    
    const success = check(response, {
      'Update Product - Status is 200': (r) => r.status === 200,
      'Update Product - Response has success field': (r) => JSON.parse(r.body).success === true,
      'Update Product - Response has data field': (r) => JSON.parse(r.body).data !== undefined,
    });

    if (success) {
      updatedProductIds.push(productId);
      console.log(`✅ Updated product ${i + 1}/20: ID ${productId}`);
    } else {
      console.log(`❌ Failed to update product ${i + 1}/20: ID ${productId}`);
      errorRate.add(1);
    }

    sleep(0.1);
  }
  
  console.log(`📊 Updated ${updatedProductIds.length} products successfully`);
}

// Test function for deleting products
export function testDeleteProducts() {
  console.log('🗑️ Starting to delete 10 products...');
  
  if (createdProductIds.length < 10) {
    console.log('❌ Not enough products to delete. Need at least 10 products.');
    return;
  }

  for (let i = 0; i < 10; i++) {
    const productId = createdProductIds[i];
    
    const response = http.del(`${BASE_URL}/products/${productId}`);
    
    const success = check(response, {
      'Delete Product - Status is 200': (r) => r.status === 200,
      'Delete Product - Response has success field': (r) => JSON.parse(r.body).success === true,
    });

    if (success) {
      deletedProductIds.push(productId);
      console.log(`✅ Deleted product ${i + 1}/10: ID ${productId}`);
    } else {
      console.log(`❌ Failed to delete product ${i + 1}/10: ID ${productId}`);
      errorRate.add(1);
    }

    sleep(0.1);
  }
  
  console.log(`📊 Deleted ${deletedProductIds.length} products successfully`);
}

// Test function to get all products
export function testGetAllProducts() {
  console.log('📋 Getting all remaining products...');
  
  const response = http.get(`${BASE_URL}/products`);
  
  const success = check(response, {
    'Get All Products - Status is 200': (r) => r.status === 200,
    'Get All Products - Response has success field': (r) => JSON.parse(r.body).success === true,
    'Get All Products - Response has data field': (r) => JSON.parse(r.body).data !== undefined,
  });

  if (success) {
    const responseData = JSON.parse(response.body);
    const products = responseData.data;
    
    console.log(`📊 Total products remaining: ${products.length}`);
    console.log('📋 Product List:');
    console.log('='.repeat(80));
    console.log('ID\tName\t\t\t\tPrice\t\tStock');
    console.log('-'.repeat(80));
    
    products.forEach(product => {
      const name = product.name.length > 25 ? product.name.substring(0, 22) + '...' : product.name;
      console.log(`${product.id}\t${name.padEnd(25)}\t${product.price}\t\t${product.stock}`);
    });
    
    console.log('='.repeat(80));
    console.log(`📊 Summary:`);
    console.log(`   - Created: ${createdProductIds.length} products`);
    console.log(`   - Updated: ${updatedProductIds.length} products`);
    console.log(`   - Deleted: ${deletedProductIds.length} products`);
    console.log(`   - Remaining: ${products.length} products`);
  } else {
    console.log('❌ Failed to get all products');
    errorRate.add(1);
  }
}

// Main test function
export default function () {
  // Check if server is running
  const healthResponse = http.get('http://localhost:3000/health');
  if (healthResponse.status !== 200) {
    console.log('❌ Server is not running. Please start the server first.');
    return;
  }

  // Run tests sequentially
  testCreateProducts();
  sleep(1);
  
  testUpdateProducts();
  sleep(1);
  
  testDeleteProducts();
  sleep(1);
  
  testGetAllProducts();
  
  // End the test
  return;
}

// Setup function (runs once before all tests)
export function setup() {
  console.log('🚀 Starting K6 Performance Test for Product CRUD API');
  console.log('📋 Test Plan:');
  console.log('   1. Create 100 products');
  console.log('   2. Update 20 products');
  console.log('   3. Delete 10 products');
  console.log('   4. Display all remaining products');
  console.log('='.repeat(60));
  
  // Check server health
  const healthResponse = http.get('http://localhost:3000/health');
  if (healthResponse.status !== 200) {
    console.log('❌ Server is not running. Please start the server first.');
    return false;
  }
  
  console.log('✅ Server is running and ready for testing');
  return true;
}

// Teardown function (runs once after all tests)
export function teardown(data) {
  console.log('='.repeat(60));
  console.log('🏁 K6 Performance Test Completed');
  console.log('📊 Final Results:');
  console.log(`   - Products Created: ${createdProductIds.length}/100`);
  console.log(`   - Products Updated: ${updatedProductIds.length}/20`);
  console.log(`   - Products Deleted: ${deletedProductIds.length}/10`);
  console.log('🎉 Test execution finished!');
}

