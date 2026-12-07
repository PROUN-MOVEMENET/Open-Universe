import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { createOpenApiDocument } from './swagger';

// Writes the OpenAPI document to packages/api-client/openapi.json (the
// committed snapshot packages/api-client generates its types from) without a
// database, Redis or a listening server: `preview: true` builds the module
// graph and registers controllers but never runs provider factories, so no
// connections are opened. Run from the compiled output (`bun run
// openapi:emit` builds first) - the @nestjs/swagger CLI plugin that infers
// DTO schemas is a tsc transformer, so running src/ directly would emit a
// spec missing every plugin-inferred property.

// ConfigModule.forRoot's validateEnv runs at import time, preview or not -
// placeholders satisfy it; nothing here connects to anything.
const PLACEHOLDER_ENV = [
  'DATABASE_URL',
  'REDIS_URL',
  'R2_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET_NAME',
  'R2_PUBLIC_URL',
  'JWT_SECRET',
];

async function emit() {
  for (const key of PLACEHOLDER_ENV) {
    process.env[key] ||= 'openapi-emit-placeholder';
  }
  // Imported only after the env is filled in - see above.
  const { AppModule } = await import('./app.module.js');
  const app = await NestFactory.create(AppModule, {
    preview: true,
    abortOnError: false,
    logger: ['error', 'warn'],
  });
  const document = createOpenApiDocument(app);
  const out =
    process.argv[2] ??
    resolve(__dirname, '../../../packages/api-client/openapi.json');
  writeFileSync(out, JSON.stringify(document, null, 2) + '\n');
  await app.close();
  console.log(`OpenAPI spec written to ${out}`);
}
void emit();
