import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import app from "../src/index.js";

describe("Rota GET /products/:id/discount", () => {
	let server: ReturnType<typeof app.listen>;
	let baseUrl: string;
	let productId: number;

	beforeAll(async () => {
		server = app.listen(0);
		const { port } = server.address() as AddressInfo;
		baseUrl = `http://127.0.0.1:${port}`;

		// Cria um produto de R$ 200 para validar os cálculos de desconto
		const res = await fetch(`${baseUrl}/products`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "Headset USB", price: 200 }),
		});
		const body = await res.json();
		productId = body.id;
	});

	afterAll(() => {
		server.close();
	});

	it("deve calcular corretamente um desconto válido (ex: 15%)", async () => {
		const res = await fetch(
			`${baseUrl}/products/${productId}/discount?percent=15`,
		);
		const body = await res.json();

		expect(res.status).toBe(200);
		expect(body).toEqual({
			id: productId,
			price: 200,
			finalPrice: 170,
		});
	});

	it("deve aceitar os limites exatos de 0% e 100% de desconto", async () => {
		const resZero = await fetch(
			`${baseUrl}/products/${productId}/discount?percent=0`,
		);
		expect(resZero.status).toBe(200);
		expect(await resZero.json()).toEqual({
			id: productId,
			price: 200,
			finalPrice: 200,
		});

		const resTotal = await fetch(
			`${baseUrl}/products/${productId}/discount?percent=100`,
		);
		expect(resTotal.status).toBe(200);
		expect(await resTotal.json()).toEqual({
			id: productId,
			price: 200,
			finalPrice: 0,
		});
	});

	it("deve retornar 400 quando percent for negativo, maior que 100 ou não numérico", async () => {
		const resNegativo = await fetch(
			`${baseUrl}/products/${productId}/discount?percent=-10`,
		);
		expect(resNegativo.status).toBe(400);
		expect(await resNegativo.json()).toEqual({ message: "Percentual inválido" });

		const resAcima = await fetch(
			`${baseUrl}/products/${productId}/discount?percent=101`,
		);
		expect(resAcima.status).toBe(400);
		expect(await resAcima.json()).toEqual({ message: "Percentual inválido" });

		const resInvalido = await fetch(
			`${baseUrl}/products/${productId}/discount?percent=invalido`,
		);
		expect(resInvalido.status).toBe(400);
		expect(await resInvalido.json()).toEqual({ message: "Percentual inválido" });
	});

	it("deve retornar 404 quando o produto não for encontrado", async () => {
		const res = await fetch(`${baseUrl}/products/99999/discount?percent=10`);
		const body = await res.json();

		expect(res.status).toBe(404);
		expect(body).toEqual({ message: "Produto não encontrado" });
	});
});
