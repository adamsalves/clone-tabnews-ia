import { Suspense } from "react";

import ConfettiBurst from "./confetti";

const phrase =
  "Estamos neste exato momento construindo o TabNews, um lugar na internet para quem trabalha com tecnologia e precisa consumir conteúdo com valor concreto.";

const formatter = new Intl.NumberFormat("pt-BR");

async function publishedContentsTotal() {
  try {
    const response = await fetch(
      "https://www.tabnews.com.br/api/v1/contents?per_page=1&strategy=old",
      { cache: "no-store", signal: AbortSignal.timeout(2000) },
    );
    const value = response.headers.get("x-pagination-total-rows");
    const total = value ? Number(value) : NaN;
    return response.ok && Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

async function ContentCount() {
  const total = await publishedContentsTotal();

  return (
    <p className="count">
      {total === null ? "—" : formatter.format(total)} conteúdos publicados no
      TabNews
    </p>
  );
}

export default function UnderConstruction() {
  return (
    <main>
      <ConfettiBurst />
      <h1>Em construção</h1>
      <p className="phrase">{phrase}</p>
      <Suspense fallback={<p className="count">carregando contagem…</p>}>
        <ContentCount />
      </Suspense>
      <a href="https://www.tabnews.com.br/">Site oficial do TabNews ↗</a>
    </main>
  );
}
