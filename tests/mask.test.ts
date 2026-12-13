import { describe, expect, it } from "vitest";
import { mask } from "../src/mask.js";

describe("Função mask()", () => {
	it("deve mascarar cartão de crédito com espaços, hífens ou contínuo mantendo os 4 últimos dígitos", () => {
		expect(mask("Cartão: 1234 5678 9012 3456")).toBe(
			"Cartão: **** **** **** 3456",
		);
		expect(mask("Cartão: 1234-5678-9012-3456")).toBe(
			"Cartão: **** **** **** 3456",
		);
		expect(mask("Cartão: 1234567890123456")).toBe("Cartão: **** **** **** 3456");
	});

	it("deve mascarar CPF formatado e sem formatação", () => {
		expect(mask("CPF do cliente: 123.456.789-09")).toBe(
			"CPF do cliente: ***.***.***-**",
		);
		expect(mask("CPF sem pontos: 12345678909")).toBe(
			"CPF sem pontos: ***.***.***-**",
		);
	});

	it("deve mascarar campos senha e password em JSON ou formato chave=valor", () => {
		expect(mask('{"usuario":"admin","senha":"segredo123"}')).toBe(
			'{"usuario":"admin","senha":"****"}',
		);
		expect(mask("password=minhasenha")).toBe("password=****");
		expect(mask("SENHA: 123456")).toBe("SENHA: ****");
	});

	it("não deve alterar textos comuns sem dados sensíveis", () => {
		const textoSeguro = "Pedido #42 aprovado para o produto Teclado Mecânico";
		expect(mask(textoSeguro)).toBe(textoSeguro);
	});
});
