import express from 'express';
import { getPayloadClient } from './get-payload';
import { nextApp, nextHandler } from './next-utils';
import * as trpcExpress from '@trpc/server/adapters/express';
import { appRouter } from './trpc';
import { inferAsyncReturnType } from '@trpc/server';
import bodyParser from 'body-parser';
import { IncomingMessage } from 'http';
import { stripeWebhookHandler } from './webhook';
import nextBuild from 'next/dist/build';
import path from 'path';
import { PayloadRequest } from 'payload/types';
import { parse } from 'url';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const createContext = ({
  req,
  res,
}: trpcExpress.CreateExpressContextOptions) => ({ req, res });

export type ExpressContext = inferAsyncReturnType<typeof createContext>;

export type WebhookRequest = IncomingMessage & { rawBody: Buffer };

const startServer = async () => {
  const webhookMiddleware = bodyParser.json({
    verify: (req: WebhookRequest, _, buffer) => {
      req.rawBody = buffer;
    },
  });

  app.post('/api/webhook/stripe', webhookMiddleware, stripeWebhookHandler);

  // Lightweight health check for the host (e.g. Render). Returns 200 with no
  // rendering, DB access or self-fetch, so the deploy can go live independently
  // of page logic. Registered before the Next.js catch-all below.
  app.get('/healthz', (_req, res) => {
    res.status(200).send('ok');
  });

  const payload = await getPayloadClient({
    initOptions: {
      express: app,
      onInit: async (cms) => {
        cms.logger.info(`Admin URL: ${cms.getAdminURL()}`);
      },
    },
  });

  if (process.env.NEXT_BUILD) {
    app.listen(PORT, '0.0.0.0', async () => {
      payload.logger.info('Next.js is building for production');

      // @ts-expect-error
      await nextBuild(path.join(__dirname, '../'));

      process.exit();
    });

    return;
  }

  const cartRouter = express.Router();
  cartRouter.use(payload.authenticate);
  cartRouter.get('/', (req, res) => {
    const request = req as PayloadRequest;
    if (!request.user) return res.redirect('/sign-in?origin=cart');
    const parsedUrl = parse(req.url, true);
    return nextApp.render(req, res, '/cart', parsedUrl.query);
  });

  app.use('/cart', cartRouter);

  app.use(
    '/api/trpc',
    trpcExpress.createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  app.use((req, res) => nextHandler(req, res));

  nextApp.prepare().then(() => {
    payload.logger.info('Next.js is ready');

    // Bind to 0.0.0.0 so hosts that probe IPv4 (e.g. Render) detect the open
    // port. A bare app.listen(PORT) binds to IPv6 `::` and is missed.
    app.listen(PORT, '0.0.0.0', async () => {
      payload.logger.info(
        `Server listening on 0.0.0.0:${PORT} - ${process.env.NEXT_PUBLIC_SERVER_URL}`
      );
    });
  });
};

startServer();
