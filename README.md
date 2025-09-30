# Product Specifications API

A serverless REST API for accessing product specifications stored in a flexible JSON format using AWS services.

## Architecture

The API is built using AWS serverless architecture:
- **API Gateway**: REST API endpoints
- **Lambda Functions**: Business logic and data seeding
- **DynamoDB**: NoSQL database with flexible JSON schema
- **CDK**: Infrastructure as Code

![Architecture Diagram](./generated-diagrams/product-specs-api-architecture.png)

## API Endpoints

### Base URL
```
https://ahffv8v919.execute-api.us-east-1.amazonaws.com/prod/
```

### Available Endpoints

#### GET /products
Returns a paginated list of all products.

**Query Parameters:**
- `limit` (optional): Maximum number of results (default: 20)
- `lastEvaluatedKey` (optional): Pagination token for next page

**Example:**
```bash
curl "https://ahffv8v919.execute-api.us-east-1.amazonaws.com/prod/products"
```

#### GET /products/{id}
Returns a specific product by ID.

**Example:**
```bash
curl "https://ahffv8v919.execute-api.us-east-1.amazonaws.com/prod/products/prod-001"
```

#### GET /products/category/{category}
Returns all products in a specific category.

**Example:**
```bash
curl "https://ahffv8v919.execute-api.us-east-1.amazonaws.com/prod/products/category/Electronics"
```

## Sample Data

The API includes sample product data across multiple categories:
- Electronics (Headphones, Smart Watch, Gaming Mouse)
- Food (Organic Coffee Beans)
- Furniture (Ergonomic Office Chair)

## Data Schema

Products are stored with a flexible JSON schema including:
- `productId`: Unique identifier
- `name`: Product name
- `category`: Product category (indexed for filtering)
- `brand`: Product brand
- `price`: Product price (optional)
- `description`: Product description (optional)
- `specifications`: Flexible object for product-specific attributes
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## Deployment

The infrastructure is deployed using AWS CDK:

```bash
cd cdk-app
npm install
npm run build
npx cdk deploy
```

## Testing

All endpoints have been tested and are working correctly:
- ✅ GET /products - Returns all products with pagination
- ✅ GET /products/{id} - Returns specific product
- ✅ GET /products/category/{category} - Returns filtered products
- ✅ Sample data populated automatically on deployment

## Requirements Fulfilled

All specification requirements have been implemented:
1. ✅ Flexible JSON schema product storage
2. ✅ REST API for product retrieval
3. ✅ Consistent JSON response format
4. ✅ Sample data management and population
