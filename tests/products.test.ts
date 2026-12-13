import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import app from "../src/index.js";

describe("Rotas de /products", () => {
	let server: ReturnType<typeof app.listen>;
	let baseUrl: string;

	beforeAll(() => {
		server = app.listen(0);
		const { port } = server.address() as AddressInfo;
		baseUrl = `http://127.0.0.1:${port}`;
	});

	afterAll(() => {
		server.close();
	});

	it("GET /products deve iniciar retornando uma lista vazia", async () => {
		const res = await fetch(`${baseUrl}/products`);
		const body = await res.json();

		expect(res.status).toBe(200);
		expect(body).toEqual([]);
	});

	it("POST /products deve criar um novo produto e retornar status 201", async () => {
		const res = await fetch(`${baseUrl}/products`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "Teclado Mecânico", price: 250 }),
		});
		const body = await res.json();

		expect(res.status).toBe(201);
		expect(body).toEqual({ id: 1, name: "Teclado Mecânico", price: 250 });
	});

	it("PUT /products/:id deve atualizar um produto existente", async () => {
		const res = await fetch(`${baseUrl}/products/1`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "Teclado RGB", price: 300 }),
		});
		const body = await res.json();

		expect(res.status).toBe(200);
		expect(body).toEqual({ id: 1, name: "Teclado RGB", price: 300 });
	});

	it("PUT /products/:id deve retornar 404 para produto inexistente", async () => {
		const res = await fetch(`${baseUrl}/products/999`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "Inexistente", price: 100 }),
		});
		const body = await res.json();

		expect(res.status).toBe(404);
		expect(body).toEqual({ message: "Produto não encontrado" });
	});

	it("GET /products/:id/discount deve calcular o desconto corretamente", async () => {
		const res = await fetch(`${baseUrl}/products/1/discount?percent=20`);
		const body = await res.json();

		expect(res.status).toBe(200);
		expect(body).toEqual({ id: 1, price: 300, finalPrice: 240 });
	});

	it("GET /products/:id/discount deve retornar 400 para percentual inválido", async () => {
		const res = await fetch(`${baseUrl}/products/1/discount?percent=150`);
		const body = await res.json();

		expect(res.status).toBe(400);
		expect(body).toEqual({ message: "Percentual inválido" });
	});

	it("GET /products/:id/discount deve retornar 404 para produto inexistente", async () => {
		const res = await fetch(`${baseUrl}/products/999/discount?percent=10`);
		const body = await res.json();

		expect(res.status).toBe(404);
		expect(body).toEqual({ message: "Produto não encontrado" });
	});

	it("DELETE /products/:id deve remover um produto existente e retornar 204", async () => {
		const res = await fetch(`${baseUrl}/products/1`, {
			method: "DELETE",
		});

		expect(res.status).toBe(204);
	});

	it("DELETE /products/:id deve retornar 404 ao tentar remover produto inexistente", async () => {
		const res = await fetch(`${baseUrl}/products/999`, {
			method: "DELETE",
		});
		const body = await res.json();

		expect(res.status).toBe(404);
		expect(body).toEqual({ message: "Produto não encontrado" });
	});
});
