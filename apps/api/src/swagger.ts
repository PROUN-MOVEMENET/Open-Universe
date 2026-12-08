import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

// Single source for the OpenAPI document - used both by main.ts (Swagger UI
// at /api, raw spec at /api-json) and by openapi-emit.ts (the committed
// packages/api-client/openapi.json snapshot), so the two can't drift.
export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Open Universe API')
    .setDescription('Raw OpenAPI spec: /api-json')
    .setVersion('0.1.0')
    // Registers the `bearer` scheme that @ApiBearerAuth() routes reference -
    // without it Swagger UI shows no Authorize button.
    .addBearerAuth()
    .build();
  return SwaggerModule.createDocument(app, config);
}
