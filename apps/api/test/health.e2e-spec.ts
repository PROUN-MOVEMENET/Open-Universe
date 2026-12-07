import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AiGatewayProcessor } from '../src/ai-gateway/ai-gateway.processor';

describe('HealthController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    // This suite finishes in milliseconds, so app.close() would otherwise run
    // while the BullMQ worker is still opening its Redis connection - the
    // half-open connection keeps the jest worker alive and jest force-kills
    // it ("A worker process has failed to exit gracefully"). The slower
    // suites never hit this window.
    await app.get(AiGatewayProcessor).worker.waitUntilReady();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health → { status: "ok" }', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });
});
