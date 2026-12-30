import 'reflect-metadata';
import express from 'express';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from '../dist/app.module.js';
import { configureApp } from '../dist/bootstrap.js';

let serverPromise;

async function getServer() {
  if (!serverPromise) {
    serverPromise = (async () => {
      const server = express();
      const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
      configureApp(app);
      await app.init();
      return server;
    })();
  }
  return serverPromise;
}

export default async function handler(req, res) {
  try {
    const server = await getServer();
    server(req, res);
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ statusCode: 500, message: 'Internal server error' }));
  }
}
