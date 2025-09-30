const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand, GetCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;

exports.handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    const { httpMethod, pathParameters, queryStringParameters, resource } = event;
    
    try {
        let response;
        
        if (httpMethod === 'GET') {
            if (resource === '/products' && !pathParameters) {
                // GET /products - list all products
                response = await getAllProducts(queryStringParameters);
            } else if (resource === '/products/{id}' && pathParameters?.id) {
                // GET /products/{id} - get specific product
                response = await getProductById(pathParameters.id);
            } else if (resource === '/products/category/{category}' && pathParameters?.category) {
                // GET /products/category/{category} - get products by category
                response = await getProductsByCategory(pathParameters.category);
            } else {
                response = createResponse(404, { error: 'Not Found' });
            }
        } else {
            response = createResponse(405, { error: 'Method Not Allowed' });
        }
        
        return response;
    } catch (error) {
        console.error('Error:', error);
        return createResponse(500, { error: 'Internal Server Error' });
    }
};

async function getAllProducts(queryParams) {
    const limit = queryParams?.limit ? parseInt(queryParams.limit) : 20;
    const lastEvaluatedKey = queryParams?.lastEvaluatedKey ? 
        JSON.parse(decodeURIComponent(queryParams.lastEvaluatedKey)) : undefined;
    
    const params = {
        TableName: TABLE_NAME,
        Limit: limit
    };
    
    if (lastEvaluatedKey) {
        params.ExclusiveStartKey = lastEvaluatedKey;
    }
    
    const result = await docClient.send(new ScanCommand(params));
    
    const response = {
        products: result.Items || [],
        pagination: {
            count: result.Items?.length || 0,
            lastEvaluatedKey: result.LastEvaluatedKey ? 
                encodeURIComponent(JSON.stringify(result.LastEvaluatedKey)) : null
        }
    };
    
    return createResponse(200, response);
}

async function getProductById(productId) {
    const params = {
        TableName: TABLE_NAME,
        Key: { productId }
    };
    
    const result = await docClient.send(new GetCommand(params));
    
    if (!result.Item) {
        return createResponse(404, { error: 'Product not found' });
    }
    
    return createResponse(200, result.Item);
}

async function getProductsByCategory(category) {
    const params = {
        TableName: TABLE_NAME,
        IndexName: 'CategoryIndex',
        KeyConditionExpression: 'category = :category',
        ExpressionAttributeValues: {
            ':category': category
        }
    };
    
    const result = await docClient.send(new QueryCommand(params));
    
    return createResponse(200, {
        products: result.Items || [],
        count: result.Items?.length || 0
    });
}

function createResponse(statusCode, body) {
    return {
        statusCode,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        },
        body: JSON.stringify(body)
    };
}
