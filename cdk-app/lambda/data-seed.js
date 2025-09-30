const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;

const sampleProducts = [
    {
        productId: 'prod-001',
        name: 'Wireless Bluetooth Headphones',
        category: 'Electronics',
        brand: 'TechSound',
        price: 99.99,
        description: 'High-quality wireless headphones with noise cancellation',
        specifications: {
            batteryLife: '20 hours',
            connectivity: 'Bluetooth 5.0',
            weight: '250g',
            color: 'Black'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-002',
        name: 'Smart Fitness Watch',
        category: 'Electronics',
        brand: 'FitTech',
        price: 199.99,
        description: 'Advanced fitness tracking with heart rate monitoring',
        specifications: {
            batteryLife: '7 days',
            waterResistance: '50m',
            display: '1.4 inch AMOLED',
            sensors: ['Heart Rate', 'GPS', 'Accelerometer']
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-003',
        name: 'Organic Coffee Beans',
        category: 'Food',
        brand: 'Mountain Roast',
        price: 24.99,
        description: 'Premium organic coffee beans from Colombian highlands',
        specifications: {
            origin: 'Colombia',
            roastLevel: 'Medium',
            weight: '1kg',
            organic: true,
            fairTrade: true
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-004',
        name: 'Ergonomic Office Chair',
        category: 'Furniture',
        brand: 'ComfortSeating',
        price: 299.99,
        description: 'Adjustable ergonomic chair with lumbar support',
        specifications: {
            material: 'Mesh and Fabric',
            adjustableHeight: true,
            lumbarSupport: true,
            armrests: 'Adjustable',
            warranty: '5 years'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: 'prod-005',
        name: 'Wireless Gaming Mouse',
        category: 'Electronics',
        brand: 'GamePro',
        price: 79.99,
        description: 'High-precision wireless gaming mouse with RGB lighting',
        specifications: {
            dpi: '16000',
            connectivity: 'Wireless 2.4GHz',
            batteryLife: '70 hours',
            buttons: 8,
            rgbLighting: true
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
];

exports.handler = async (event) => {
    console.log('Seeding sample data...');
    
    try {
        for (const product of sampleProducts) {
            const params = {
                TableName: TABLE_NAME,
                Item: product
            };
            
            await docClient.send(new PutCommand(params));
            console.log(`Inserted product: ${product.productId}`);
        }
        
        return {
            statusCode: 200,
            body: JSON.stringify({
                message: 'Sample data seeded successfully',
                count: sampleProducts.length
            })
        };
    } catch (error) {
        console.error('Error seeding data:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: 'Failed to seed data'
            })
        };
    }
};
