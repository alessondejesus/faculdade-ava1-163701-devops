import type { NextFunction, Request, Response } from "express";
import client from "prom-client";

client.collectDefaultMetrics();

const requestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total de requisições HTTP",
  labelNames: ["method", "route", "status"],
});

const requestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Tempo de resposta das requisições HTTP",
  labelNames: ["method", "route", "status"],
});

export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  res.on("finish", () => {
    const seconds = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.path;
    const status = String(res.statusCode);

    requestsTotal.labels(req.method, route, status).inc();
    requestDuration.labels(req.method, route, status).observe(seconds);
  });

  next();
}

export async function metricsHandler(_: Request, res: Response) {
  res.set("Content-Type", client.register.contentType);
  res.send(await client.register.metrics());
}
