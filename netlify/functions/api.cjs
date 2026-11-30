
require('reflect-metadata');

const { NestFactory } = require('@nestjs/core');
const { ExpressAdapter } = require('@nestjs/platform-express');
const serverless = require('serverless-http');
const { AppModule } = require('../../dist/app.module.js');

let cachedHandler;

async function bootstrap() {
  const adapter = new ExpressAdapter();

  const app = await NestFactory.create(
    AppModule,
    adapter
  );

  await app.init();

  return serverless(adapter.getInstance());
}

exports.handler = async (event, context) => {
  if (!cachedHandler) {
    cachedHandler = await bootstrap();
  }

  const path = event.path.replace(
    /^\/\.netlify\/functions\/api(?=\/|$)/,
    ''
  ) || '/';

  return cachedHandler(
    { ...event, path },
    context
  );
};
