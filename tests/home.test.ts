import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

test("a home responde 200 e exibe 'Em Construção'", async () => {
  const response = await fetch(baseUrl);
  expect(response.status).toBe(200);

  const html = (await response.text()).toLowerCase();
  const heading = html.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1] ?? "";
  expect(heading).toContain("em construção");
});

test("endereço inexistente responde 404", async () => {
  const response = await fetch(`${baseUrl}/essa-rota-nao-existe`);
  expect(response.status).toBe(404);
});
