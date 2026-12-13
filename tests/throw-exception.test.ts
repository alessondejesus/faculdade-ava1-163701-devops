import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import app from "../src/index.js";

describe("Rota GET /throw-exception", () => {
	it("deve lançar exceção, retornar status 500 e registrar a métrica de erro", async () => {
		const server = app.listen(0);
		const { port } = server.address() as AddressInfo;

		try {
			const response = await fetch(`http://127.0.0.1:${port}/throw-exception`);
			const body = await response.json();

			expect(response.status).toBe(500);
			expect(body).toEqual({ message: "Erro interno" });

			// Verifica se o metricsMiddleware também registrou o status 500 na rota
			const metricsResponse = await fetch(`http://127.0.0.1:${port}/metrics`);
			const metricsText = await metricsResponse.text();

			expect(metricsResponse.status).toBe(200);
			expect(metricsText).toContain(
				'http_requests_total{method="GET",route="/throw-exception",status="500"} 1',
			);
		} finally {
			server.close();
		}
	});
});
