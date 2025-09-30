import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import * as path from 'path';

export class CdkAppStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // DynamoDB Table for Product Specifications
    const productTable = new dynamodb.Table(this, 'ProductSpecsTable', {
      tableName: 'ProductSpecifications',
      partitionKey: {
        name: 'productId',
        type: dynamodb.AttributeType.STRING
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    // Global Secondary Index for category queries
    productTable.addGlobalSecondaryIndex({
      indexName: 'CategoryIndex',
      partitionKey: {
        name: 'category',
        type: dynamodb.AttributeType.STRING
      }
    });

    // Lambda function for Product API
    const productApiFunction = new lambda.Function(this, 'ProductApiFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'product-api.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda')),
      environment: {
        TABLE_NAME: productTable.tableName
      },
      timeout: cdk.Duration.seconds(30)
    });

    // Grant DynamoDB permissions to Lambda
    productTable.grantReadData(productApiFunction);

    // Lambda function for data seeding
    const dataSeedFunction = new lambda.Function(this, 'DataSeedFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'data-seed.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda')),
      environment: {
        TABLE_NAME: productTable.tableName
      },
      timeout: cdk.Duration.seconds(60)
    });

    // Grant DynamoDB write permissions to seed function
    productTable.grantWriteData(dataSeedFunction);

    // API Gateway
    const api = new apigateway.RestApi(this, 'ProductSpecsApi', {
      restApiName: 'Product Specifications API',
      description: 'API for accessing product specifications',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization']
      }
    });

    // Lambda integration
    const productApiIntegration = new apigateway.LambdaIntegration(productApiFunction);

    // API Resources and Methods
    const productsResource = api.root.addResource('products');
    
    // GET /products
    productsResource.addMethod('GET', productApiIntegration);
    
    // GET /products/{id}
    const productByIdResource = productsResource.addResource('{id}');
    productByIdResource.addMethod('GET', productApiIntegration);
    
    // GET /products/category/{category}
    const categoryResource = productsResource.addResource('category');
    const productsByCategoryResource = categoryResource.addResource('{category}');
    productsByCategoryResource.addMethod('GET', productApiIntegration);

    // Custom resource to trigger data seeding after deployment
    const seedDataProvider = new lambda.Function(this, 'SeedDataProvider', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        const { LambdaClient, InvokeCommand } = require('@aws-sdk/client-lambda');
        const response = require('cfn-response');
        
        const lambda = new LambdaClient({});
        
        exports.handler = async (event, context) => {
          console.log('Event:', JSON.stringify(event, null, 2));
          
          if (event.RequestType === 'Create' || event.RequestType === 'Update') {
            try {
              const params = {
                FunctionName: process.env.SEED_FUNCTION_NAME,
                InvocationType: 'RequestResponse'
              };
              
              const result = await lambda.send(new InvokeCommand(params));
              console.log('Seed function result:', result);
              
              await response.send(event, context, response.SUCCESS, {
                Message: 'Data seeded successfully'
              });
            } catch (error) {
              console.error('Error:', error);
              await response.send(event, context, response.FAILED, {
                Message: error.message
              });
            }
          } else {
            await response.send(event, context, response.SUCCESS, {});
          }
        };
      `),
      environment: {
        SEED_FUNCTION_NAME: dataSeedFunction.functionName
      },
      timeout: cdk.Duration.minutes(5)
    });

    // Grant permission to invoke seed function
    dataSeedFunction.grantInvoke(seedDataProvider);

    // Custom resource
    new cdk.CustomResource(this, 'SeedDataResource', {
      serviceToken: seedDataProvider.functionArn
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'Product Specifications API URL'
    });

    new cdk.CfnOutput(this, 'TableName', {
      value: productTable.tableName,
      description: 'DynamoDB Table Name'
    });
  }
}
