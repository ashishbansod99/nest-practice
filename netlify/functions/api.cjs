
let cachedHandler;

async function bootstrap() {
  await import('reflect-metadata');

  const { NestFactory } = await import('@nestjs/core');
  const { ExpressAdapter } = await import(
    '@nestjs/platform-express'
  );

  const { default: serverless } = await import(
    'serverless-http'
  );

  const { AppModule } = await import(
    '../../dist/app.module.js'
  );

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
