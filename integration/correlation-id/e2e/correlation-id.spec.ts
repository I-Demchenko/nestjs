import * as request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication, ConsoleLogger } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { expect } from 'chai';
import * as sinon from 'sinon';

describe('Correlation ID', () => {
  let server;
  let app: INestApplication;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    app.useLogger(new ConsoleLogger());
    server = app.getHttpServer();
    await app.init();
  });

  it('should generate a correlation ID when missing', async () => {
    const res = await request(server).get('/');
    expect(res.header).to.have.property('x-correlation-id');
    expect(res.header['x-correlation-id']).to.match(/^[0-9a-f-]{36}$/);
  });

  it('should preserve provided correlation ID', async () => {
    const customId = 'custom-id-123';
    const res = await request(server)
      .get('/')
      .set('x-correlation-id', customId);
    expect(res.header['x-correlation-id']).to.equal(customId);
  });

  it('should include correlation ID in logs', async () => {
    const customId = 'log-id-123';
    const stdoutSpy = sinon.spy(process.stdout, 'write');

    await request(server)
      .get('/')
      .set('x-correlation-id', customId);

    const logs = stdoutSpy.getCalls().map(call => call.args[0]);
    stdoutSpy.restore();

    const cidLog = logs.find(log => typeof log === 'string' && log.includes(`[cid=${customId}]`));

    expect(cidLog).to.not.be.undefined;
  });

  it('should not leak correlation ID across concurrent requests', async () => {
    const id1 = 'id-1';
    const id2 = 'id-2';

    const req1 = request(server).get('/delay').set('x-correlation-id', id1);
    const req2 = request(server).get('/delay').set('x-correlation-id', id2);

    const [res1, res2] = await Promise.all([req1, req2]);

    expect(res1.header['x-correlation-id']).to.equal(id1);
    expect(res2.header['x-correlation-id']).to.equal(id2);
  });

  afterEach(async () => {
    await app.close();
  });
});
