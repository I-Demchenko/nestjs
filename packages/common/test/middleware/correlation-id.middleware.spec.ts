import { expect } from 'chai';
import * as sinon from 'sinon';
import { CorrelationIdMiddleware } from '../../middleware/correlation-id.middleware';
import { RequestContextStorage } from '../../services/request-context-storage';

describe('CorrelationIdMiddleware', () => {
  let middleware: CorrelationIdMiddleware;

  it('should use default header', () => {
    middleware = new CorrelationIdMiddleware();
    const req = { headers: {} };
    const res = { setHeader: sinon.spy() };
    const next = sinon.spy();

    middleware.use(req, res, next);

    expect(res.setHeader.calledOnce).to.be.true;
    expect(res.setHeader.firstCall.args[0]).to.equal('x-correlation-id');
    expect(next.calledOnce).to.be.true;
  });

  it('should use custom header from options', () => {
    middleware = new CorrelationIdMiddleware({ header: 'X-Custom-ID' });
    const req = { headers: {} };
    const res = { setHeader: sinon.spy() };
    const next = sinon.spy();

    middleware.use(req, res, next);

    expect(res.setHeader.calledOnce).to.be.true;
    expect(res.setHeader.firstCall.args[0]).to.equal('x-custom-id');
  });

  it('should preserve incoming correlation ID', () => {
    middleware = new CorrelationIdMiddleware();
    const customId = 'existing-id';
    const req = { headers: { 'x-correlation-id': customId } };
    const res = { setHeader: sinon.spy() };
    const next = sinon.spy();

    middleware.use(req, res, next);

    expect(res.setHeader.calledWith('x-correlation-id', customId)).to.be.true;
  });

  it('should store correlation ID in RequestContextStorage', (done) => {
    middleware = new CorrelationIdMiddleware();
    const customId = 'store-id';
    const req = { headers: { 'x-correlation-id': customId } };
    const res = { setHeader: sinon.spy() };
    const next = () => {
      expect(RequestContextStorage.get('correlationId')).to.equal(customId);
      done();
    };

    middleware.use(req, res, next);
  });
});
