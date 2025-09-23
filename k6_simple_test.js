import http from 'k6/http';
import { check, sleep } from 'k6';

// Base URL for the API
const BASE_URL = 'http://localhost:3000/api/v1';

// Global variables to store created product IDs
let createdProductIds = [];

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

// Test configuration - single user, single iteration
export const options = {
  vus: 1, // 1 virtual user
  iterations: 1, // 1 iteration
};

// Main test function
export default function () {
  console.log('🚀 Starting K6 Test for Product CRUD API');
  console.log('='.repeat(60));

  // Check if server is running
  const healthResponse = http.get('http://localhost:3000/health');
  if (healthResponse.status !== 200) {
    console.log('❌ Server is not running. Please start the server first.');
    return;
  }
  console.log('✅ Server is running and ready for testing');

  // 1. CREATE 100 PRODUCTS
  console.log('\n📝 STEP 1: Creating 100 products...');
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
    });

    if (success) {
      const responseData = JSON.parse(response.body);
      createdProductIds.push(responseData.data.id);
      if ((i + 1) % 10 === 0) {
        console.log(`✅ Created ${i + 1}/100 products`);
      }
    } else {
      console.log(`❌ Failed to create product ${i + 1}/100`);
    }

    sleep(0.05); // Small delay
  }
  console.log(`📊 Successfully created ${createdProductIds.length}/100 products`);

  // 2. UPDATE 20 PRODUCTS
  console.log('\n🔄 STEP 2: Updating 20 products...');
  let updatedCount = 0;
  for (let i = 0; i < 20 && i < createdProductIds.length; i++) {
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
    });

    if (success) {
      updatedCount++;
      console.log(`✅ Updated product ${i + 1}/20: ID ${productId}`);
    } else {
      console.log(`❌ Failed to update product ${i + 1}/20: ID ${productId}`);
    }

    sleep(0.05);
  }
  console.log(`📊 Successfully updated ${updatedCount}/20 products`);

  // 3. DELETE 10 PRODUCTS
  console.log('\n🗑️ STEP 3: Deleting 10 products...');
  let deletedCount = 0;
  for (let i = 0; i < 10 && i < createdProductIds.length; i++) {
    const productId = createdProductIds[i];
    
    const response = http.del(`${BASE_URL}/products/${productId}`);
    
    const success = check(response, {
      'Delete Product - Status is 200': (r) => r.status === 200,
      'Delete Product - Response has success field': (r) => JSON.parse(r.body).success === true,
    });

    if (success) {
      deletedCount++;
      console.log(`✅ Deleted product ${i + 1}/10: ID ${productId}`);
    } else {
      console.log(`❌ Failed to delete product ${i + 1}/10: ID ${productId}`);
    }

    sleep(0.05);
  }
  console.log(`📊 Successfully deleted ${deletedCount}/10 products`);

  // 4. GET ALL REMAINING PRODUCTS
  console.log('\n📋 STEP 4: Getting all remaining products...');
  const response = http.get(`${BASE_URL}/products`);
  
  const success = check(response, {
    'Get All Products - Status is 200': (r) => r.status === 200,
    'Get All Products - Response has success field': (r) => JSON.parse(r.body).success === true,
  });

  if (success) {
    const responseData = JSON.parse(response.body);
    const products = responseData.data;
    
    console.log(`📊 Total products remaining: ${products.length}`);
    console.log('\n📋 Product List:');
    console.log('='.repeat(100));
    console.log('ID\tName\t\t\t\t\tPrice\t\tStock\t\tCreated At');
    console.log('-'.repeat(100));
    
    products.forEach(product => {
      const name = product.name.length > 30 ? product.name.substring(0, 27) + '...' : product.name;
      const createdAt = new Date(product.created_at).toLocaleDateString();
      console.log(`${product.id}\t${name.padEnd(30)}\t${product.price}\t\t${product.stock}\t\t${createdAt}`);
    });
    
    console.log('='.repeat(100));
    console.log('\n📊 FINAL SUMMARY:');
    console.log(`   ✅ Products Created: ${createdProductIds.length}/100`);
    console.log(`   🔄 Products Updated: ${updatedCount}/20`);
    console.log(`   🗑️ Products Deleted: ${deletedCount}/10`);
    console.log(`   📋 Products Remaining: ${products.length}`);
    console.log(`   📈 Success Rate: ${((createdProductIds.length + updatedCount + deletedCount) / 130 * 100).toFixed(1)}%`);
  } else {
    console.log('❌ Failed to get all products');
  }

  console.log('\n🎉 K6 Test Completed Successfully!');
}

