import { Suspense } from "react";

import ConfettiBurst from "./confetti";

const frase =
  "Estamos neste exato momento construindo o TabNews, um lugar na internet para quem trabalha com tecnologia e precisa consumir conteúdo com valor concreto.";

const formatador = new Intl.NumberFormat("pt-BR");

async function totalDeConteudosPublicados() {
  try {
    const resposta = await fetch(
      "https://www.tabnews.com.br/api/v1/contents?per_page=1&strategy=old",
      { cache: "no-store", signal: AbortSignal.timeout(2000) },
    );
    const valor = resposta.headers.get("x-pagination-total-rows");
    const total = valor ? Number(valor) : NaN;
    return resposta.ok && Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

async function Contagem() {
  const total = await totalDeConteudosPublicados();

  return (
    <p className="contagem">
      {total === null ? "—" : formatador.format(total)} conteúdos publicados no
      TabNews
    </p>
  );
}

export default function EmConstrucao() {
  return (
    <main>
      <ConfettiBurst />
      <h1>Em construção</h1>
      <p className="frase">{frase}</p>
      <Suspense fallback={<p className="contagem">carregando contagem…</p>}>
        <Contagem />
      </Suspense>
      <a href="https://www.tabnews.com.br/">Site oficial do TabNews ↗</a>
    </main>
  );
}
