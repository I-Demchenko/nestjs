import { Inject, Injectable, Optional } from '../decorators';
import { CORRELATION_ID_OPTIONS } from '../constants';
import { NestMiddleware } from '../interfaces';
import { v4 as uuid } from 'uuid';
import { RequestContextStorage } from '../services/request-context-storage';

/**
 * @publicApi
 */
export interface CorrelationIdMiddlewareOptions {
  /**
   * The name of the header to use for the correlation ID.
   * @default 'x-correlation-id'
   */
  header?: string;
}

/**
 * @publicApi
 */
@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  private header = 'x-correlation-id';

  constructor(
    @Optional()
    @Inject(CORRELATION_ID_OPTIONS)
    options?: CorrelationIdMiddlewareOptions,
  ) {
    if (options?.header) {
      this.header = options.header.toLowerCase();
    }
  }

  use(req: any, res: any, next: () => void) {
    const correlationId = req.headers[this.header] || uuid();

    if (res.setHeader) {
      res.setHeader(this.header, correlationId);
    } else if (res.header) {
      res.header(this.header, correlationId);
    }

    RequestContextStorage.run(() => {
      RequestContextStorage.set('correlationId', correlationId);
      next();
    });
  }
}
