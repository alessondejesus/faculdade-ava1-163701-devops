import { EventEmitter } from "node:events";
import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { metricsHandler, metricsMiddleware } from "../src/metrics.js";

describe("Metrics", () => {
	it("metricsMiddleware deve chamar next() e registrar métricas no evento finish", async () => {
		const req = {
			method: "GET",
			path: "/products",
			route: { path: "/products" },
		} as unknown as Request;

		const res = Object.assign(new EventEmitter(), {
			statusCode: 200,
		}) as unknown as Response;

		const next = vi.fn() as unknown as NextFunction;

		metricsMiddleware(req, res, next);
		expect(next).toHaveBeenCalledTimes(1);

		// Simula o fim da requisição HTTP para disparar o registro das métricas
		res.emit("finish");

		// Verifica se o handler retorna as métricas registradas
		const metricsRes = {
			set: vi.fn(),
			send: vi.fn(),
		} as unknown as Response;

		await metricsHandler({} as Request, metricsRes);

		expect(metricsRes.set).toHaveBeenCalledWith(
			"Content-Type",
			expect.stringContaining("text/plain"),
		);
		expect(metricsRes.send).toHaveBeenCalledWith(
			expect.stringContaining('http_requests_total{method="GET",route="/products",status="200"} 1'),
		);
		expect(metricsRes.send).toHaveBeenCalledWith(
			expect.stringContaining("http_request_duration_seconds"),
		);
	});

	it("metricsMiddleware deve usar req.path como fallback quando req.route não existir", async () => {
		const req = {
			method: "POST",
			path: "/rota-inexistente",
		} as unknown as Request;

		const res = Object.assign(new EventEmitter(), {
			statusCode: 404,
		}) as unknown as Response;

		const next = vi.fn() as unknown as NextFunction;

		metricsMiddleware(req, res, next);
		res.emit("finish");

		const metricsRes = {
			set: vi.fn(),
			send: vi.fn(),
		} as unknown as Response;

		await metricsHandler({} as Request, metricsRes);

		expect(metricsRes.send).toHaveBeenCalledWith(
			expect.stringContaining(
				'http_requests_total{method="POST",route="/rota-inexistente",status="404"} 1',
			),
		);
	});
});
