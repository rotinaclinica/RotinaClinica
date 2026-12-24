"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const TESTIMONIALS = [
  { name: "Joana", text: "Melhor aquisição possível! Está sendo meu amigo fiel em todos os plantões. Não deixa ninguém passar sufoco." },
  { name: "Anna", text: "Indico para todos os médicos recém formados que querem manejar seus pacientes com mais rapidez e com prescrições baseadas em evidências. Vai ser o seu melhor amigo de plantão." },
  { name: "Leticia", text: "Indispensável para os plantões. Atualizado, claro e objetivo. Muito prático e com ótimas referências. Realmente facilita e otimiza os atendimentos." },
  { name: "Mateus", text: "Produto excelente. O conteúdo é confiável, baseado em evidências, completo e reúne todos os principais tópicos da prática do generalista. Recomendo bastante!" },
  { name: "Ruth", text: "Pensado exatamente para o que é mais necessário na prática clínica — seja no pronto-socorro, na enfermaria ou nos ambulatórios. As referências são de fontes sérias e atualizadas." },
  { name: "Felipe", text: "Muito completo! Tem tudo que a gente precisa. O material descomplica esse assunto. Muito bom mesmo!" },
];

function maskCpf(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return d.replace(/^(\d{3})(\d{0,3})/, "$1.$2");
  if (d.length <= 9) return d.replace(/^(\d{3})(\d{3})(\d{0,3})/, "$1.$2.$3");
  return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2})/, "$1.$2.$3-$4");
}

function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.replace(/^(\d{0,2})/, "($1");
  if (d.length <= 7) return d.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
  return d.replace(/^(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
}

function maskCard(v: string) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

function maskExpiry(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 6);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

type Method = "pix" | "card";

function trackFb(event: string, data?: Record<string, unknown>) {
  if (typeof window !== "undefined") {
    const w = window as unknown as { fbq?: (...args: unknown[]) => void };
    w.fbq?.("track", event, data);
  }
}

const PIX_ICON = (
  <svg width="20" height="20" viewBox="0 0 512 512" fill="currentColor">
    <path d="M242.4 292.5C247.8 287.1 255.1 284.1 262.5 284.1C269.9 284.1 277.2 287.1 282.6 292.5L358.3 368.2C373.6 383.5 383.9 403.3 387.6 424.9C390.4 439.8 384.4 454.8 372 464.7C358.5 475.5 340.4 478.1 324.4 471.6L262.5 447.4L200.6 471.6C184.6 478.1 166.5 475.5 152.9 464.7C140.6 454.8 134.6 439.8 137.4 424.9C141 403.3 151.3 383.5 166.6 368.2L242.4 292.5zM267.2 322.5L191.5 398.2C181.7 408 175.2 420.5 173.2 433.9C172.7 437 174.3 440.1 177.1 441.7C180.3 444.3 184.5 444.9 188.2 443.5L255.6 418.2C259.8 416.6 264.5 416.6 268.7 418.2L336 443.5C339.7 444.9 343.9 444.3 347.2 441.7C349.9 440.1 351.6 437 351 433.9C349 420.5 342.5 408 332.7 398.2L257 322.5C261.1 318.4 267.2 318.4 267.2 322.5zM374.6 150.1C387 162.5 393.1 179.4 391.9 196.6C390.7 213.9 382.3 229.8 368.6 240.7L282.6 307.5C277.2 311.8 269.9 314.1 262.5 314.1C255.1 314.1 247.8 311.8 242.4 307.5L156.4 240.7C142.7 229.8 134.3 213.9 133.1 196.6C131.9 179.4 138 162.5 150.4 150.1L190.5 110C207.2 93.38 230.3 84 254.2 84H270.8C294.7 84 317.8 93.38 334.5 110L374.6 150.1z"/>
  </svg>
);

const CARD_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
);

const PRIMARY_METHODS: { id: "pix" | "card"; label: string; sub: string; badge?: string; icon: React.ReactNode }[] = [
  { id: "card", label: "Cartão de crédito", sub: "Renova sozinho · Sem risco de perder acesso", badge: "Recomendado", icon: CARD_ICON },
  { id: "pix", label: "PIX", sub: "Renovação manual todo mês", icon: PIX_ICON },
];

const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const ACCENT: Record<"pix" | "card", string> = {
  pix:  "border-[#0f2d4a] bg-[#f0f5f9]",
  card: "border-[#3db8d4] bg-[#f0fafd]",
};

const BTN_COLOR: Record<"pix" | "card", string> = {
  pix:  "bg-[#06131f] hover:bg-[#0f2d4a]",
  card: "bg-[#3db8d4] hover:bg-[#5fcbe3] !text-[#06131f] shadow-[0_18px_40px_-14px_rgba(61,184,212,0.8)]",
};

export default function CheckoutButton({
  productId,
  userCpf,
  userPhone,
  userHasCep = true,
  plano,
  priceCents,
  couponCode,
  mensalNote,
  cardOnly = false,
  trial = false,
}: {
  // Teste grátis com cartão: nada é cobrado hoje; o mensal começa no fim do teste
  trial?: boolean;
  productId: string;
  userCpf?: string | null;
  userPhone?: string | null;
  // Sem CEP salvo (cadastro curto do checkout): pede junto com o CPF, para a nota fiscal
  userHasCep?: boolean;
  // mensal: cartão recorrente, sem parcelas · anual: pagamento único em até 12x
  plano: "mensal" | "anual";
  priceCents: number;
  // Oferta por link (?oferta=): o servidor valida o cupom e aplica o desconto;
  // priceCents já chega com desconto, só para exibição.
  couponCode?: string;
  mensalNote?: string;
  // Oferta do mensal só vale no cartão (recorrente): esconde o Pix
  cardOnly?: boolean;
}) {
  const isMensal = plano === "mensal";
  const methods = PRIMARY_METHODS.map((m) =>
    isMensal
      ? m
      : {
          ...m,
          sub: m.id === "card"
            ? `Em até 12x de ${brl(priceCents / 12)} sem juros`
            : `Pagamento único de ${brl(priceCents)}`,
        }
  );
  const router = useRouter();
  const [selected, setSelected] = useState<"pix" | "card">("card");
  const current = methods.find((m) => m.id === selected) ?? methods[0];
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [ambassadorCode, setAmbassadorCode] = useState("");
  const [showAmbassador, setShowAmbassador] = useState(false);

  // CPF modal (para quem não tem)
  const [showCpfModal, setShowCpfModal] = useState(false);
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState("");
  const [cpfSaved, setCpfSaved] = useState(false);
  const [pendingMethod, setPendingMethod] = useState<Method>("pix");


  const [testimonialIdx, setTestimonialIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length), 15000);
    return () => clearInterval(t);
  }, []);

  // Cartão inline
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [installments, setInstallments] = useState(isMensal ? 1 : 12); // anual abre em 12x: destaca o valor da parcela

  const needsPhone = false;

  // Pagamento único no cartão (anual): o Asaas exige o celular do titular. Quem não
  // tem celular no cadastro informa aqui; o servidor salva no perfil.
  const [askPhone, setAskPhone] = useState(!userPhone && !isMensal && !trial);
  const [cardPhone, setCardPhone] = useState("");

  function closeCpfModal() {
    setShowCpfModal(false);
    setCpf("");
    setPhone("");
    setCep("");
    setFieldError("");
  }

  async function saveCpfAndContinue() {
    const cpfDigits = cpf.replace(/\D/g, "");
    const phoneDigits = phone.replace(/\D/g, "");
    if (cpfDigits.length !== 11) { setFieldError("Digite um CPF válido com 11 dígitos."); return; }
    if (needsPhone && phoneDigits.length < 10) { setFieldError("Digite um celular válido."); return; }
    const cepDigits = cep.replace(/\D/g, "");
    if (!userHasCep && cepDigits.length !== 8) { setFieldError("Digite um CEP válido com 8 dígitos."); return; }
    setSaving(true);
    setFieldError("");
    const res = await fetch("/api/user/cpf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cpf: cpfDigits, ...(needsPhone ? { phone: phoneDigits } : {}), ...(!userHasCep ? { cep: cepDigits } : {}) }),
    });
    setSaving(false);
    if (!res.ok) { setFieldError("Erro ao salvar dados. Tente novamente."); return; }
    setCpfSaved(true);
    closeCpfModal();
    await pay(pendingMethod, true);
  }

  async function pay(method: "pix" | "card", hasCpf = false) {
    const hasCpfNow = !!userCpf || hasCpf || cpfSaved;

    if (!hasCpfNow) {
      setPendingMethod(method);
      setShowCpfModal(true);
      return;
    }

    if (!trial) trackFb("InitiateCheckout", { content_type: "product", content_ids: [productId] });

    setLoading(true);
    setError("");

    try {
      const code = ambassadorCode.trim().toUpperCase() || undefined;

      if (method === "pix") {
        const res = await fetch("/api/checkout/asaas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, method: "pix", ambassadorCode: code, couponCode }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (data?.code === "CPF_REQUIRED") { setPendingMethod(method); setShowCpfModal(true); return; }
          if (data?.code === "PAYMENT_IN_ANALYSIS" && data.orderId) { router.push(`/pedido/${data.orderId}`); return; }
          throw new Error(data.error ?? "Erro ao gerar PIX");
        }
        router.push(`/pedido/${data.orderId}/pix`);
        return;
      }

      if (method === "card") {
        const cardPhoneDigits = cardPhone.replace(/\D/g, "");
        if (askPhone && cardPhoneDigits.length < 10) {
          throw new Error("Informe o celular com DDD do titular do cartão.");
        }
        const [expMonth, expYear] = cardExpiry.split("/");
        const res = await fetch("/api/checkout/asaas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId,
            method: "card",
            ambassadorCode: code,
            couponCode,
            installments,
            ...(trial ? { trial: true } : {}),
            ...(askPhone ? { phone: cardPhoneDigits } : {}),
            card: {
              holderName: cardName.trim(),
              number: cardNumber.replace(/\s/g, ""),
              expiryMonth: expMonth?.trim().padStart(2, "0"),
              expiryYear: expYear?.trim().length === 2 ? `20${expYear.trim()}` : expYear?.trim(),
              ccv: cardCvv.trim(),
            },
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (data?.code === "CPF_REQUIRED") { setPendingMethod(method); setShowCpfModal(true); return; }
          if (data?.code === "PAYMENT_IN_ANALYSIS" && data.orderId) { router.push(`/pedido/${data.orderId}`); return; }
          if (data?.code === "PHONE_REQUIRED") setAskPhone(true);
          throw new Error(data.error ?? "Pagamento recusado");
        }
        if (data.status === "trial") {
          router.push("/dashboard?teste=ativado");
        } else if (data.status === "confirmed") {
          router.push(`/pedido/${data.orderId}?status=sucesso`);
        } else {
          router.push(`/pedido/${data.orderId}`);
        }
        return;
      }

    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }


  return (
    <>
      {/* Modal CPF */}
      {showCpfModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 px-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeCpfModal(); }}
        >
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-zinc-900 mb-1">Dados para pagamento</h2>
              <p className="text-xs text-zinc-500">
                {userHasCep
                  ? "Precisamos do seu CPF para emitir a nota fiscal do pagamento."
                  : "Precisamos do seu CPF e CEP para emitir a nota fiscal do pagamento."}
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#0f2d4a] mb-1">CPF</label>
                <input
                  type="text" inputMode="numeric" placeholder="000.000.000-00"
                  value={cpf} onChange={(e) => setCpf(maskCpf(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f2d4a]/40"
                />
              </div>
              {!userHasCep && (
                <div>
                  <label className="block text-xs font-bold text-[#0f2d4a] mb-1">CEP</label>
                  <input
                    type="text" inputMode="numeric" placeholder="00000-000" autoComplete="postal-code"
                    value={cep} onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 8); setCep(d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d); }}
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f2d4a]/40"
                  />
                </div>
              )}
              {needsPhone && (
                <div>
                  <label className="block text-xs font-bold text-[#0f2d4a] mb-1">Celular</label>
                  <input
                    type="tel" placeholder="(99) 99999-9999"
                    value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f2d4a]/40"
                  />
                </div>
              )}
              {fieldError && <p className="text-red-500 text-xs">{fieldError}</p>}
            </div>
            <button onClick={saveCpfAndContinue} disabled={saving}
              className="w-full bg-[#0f2d4a] hover:bg-[#1a4a6e] disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-colors text-sm">
              {saving ? "Salvando…" : "Salvar e continuar"}
            </button>
            <button onClick={closeCpfModal} className="w-full text-zinc-400 hover:text-zinc-600 text-xs py-1 transition-colors">Cancelar</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 rounded-full bg-[#3db8d4]" />
          <p className="text-sm font-bold text-[#0f2d4a] uppercase tracking-wider">{trial ? "Cartão para depois do teste" : "Forma de pagamento"}</p>
        </div>

        {/* Só o método escolhido aparece: cartão é o caminho principal; Pix fica abaixo do botão de pagar */}
        <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 ${ACCENT[selected]}`}>
          <span className={`flex-shrink-0 ${selected === "card" ? "text-[#1a6aad]" : "text-[#0f2d4a]"}`}>
            {current.icon}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              {current.label}
              {current.badge && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#3db8d4] text-white">
                  {current.badge}
                </span>
              )}
            </span>
            <span className="block text-xs text-zinc-600 mt-0.5">{trial ? "Nada é cobrado hoje" : current.sub}</span>
          </span>
        </div>

        {/* No celular o formulário empurra o botão do Pix para longe: avisar logo aqui que ele existe */}
        {selected === "card" && !cardOnly && (
          <button
            type="button"
            onClick={() => { setError(""); setSelected("pix"); }}
            className="w-full py-2 text-sm text-center text-zinc-800"
          >
            Prefere Pix? <span className="font-bold text-[#0f2d4a] underline underline-offset-2">Trocar</span>
          </button>
        )}
        {cardOnly && isMensal && !trial && (
          <p className="text-xs text-center text-zinc-700">
            O mensal é só no cartão. Prefere Pix? Escolha o plano <strong>Anual</strong> acima.
          </p>
        )}

        {/* Pix no mensal (só aparece com ASAAS_PIX_MENSAL=1): cobrança recorrente por Pix */}
        {selected === "pix" && isMensal && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 leading-relaxed">
            <strong>Todo mês chega por e-mail um novo Pix para pagar.</strong> Pague até o vencimento para não perder
            o acesso. No cartão a renovação é automática e você não precisa se preocupar com isso.
          </div>
        )}

        {/* Formulário de cartão (inline, aparece quando selecionado) */}
        {selected === "card" && (
          <div className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-[#0f2d4a] mb-1">Número do cartão</label>
              <input
                type="text" inputMode="numeric" placeholder="0000 0000 0000 0000"
                value={cardNumber} onChange={(e) => setCardNumber(maskCard(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-500 text-sm font-mono tracking-widest focus:outline-none focus:border-[#0f2d4a] focus:ring-1 focus:ring-[#0f2d4a]/30 placeholder:text-zinc-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0f2d4a] mb-1">Nome no cartão</label>
              <input
                type="text" placeholder="Como aparece no cartão"
                value={cardName} onChange={(e) => setCardName(e.target.value.toUpperCase())}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-500 text-sm uppercase focus:outline-none focus:border-[#0f2d4a] focus:ring-1 focus:ring-[#0f2d4a]/30 placeholder:text-zinc-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0f2d4a] mb-1">Validade</label>
                <input
                  type="text" inputMode="numeric" placeholder="MM/AAAA"
                  value={cardExpiry} onChange={(e) => setCardExpiry(maskExpiry(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-500 text-sm focus:outline-none focus:border-[#0f2d4a] focus:ring-1 focus:ring-[#0f2d4a]/30 placeholder:text-zinc-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0f2d4a] mb-1">CVV</label>
                <input
                  type="text" inputMode="numeric" placeholder="123"
                  value={cardCvv} onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-500 text-sm focus:outline-none focus:border-[#0f2d4a] focus:ring-1 focus:ring-[#0f2d4a]/30 placeholder:text-zinc-600"
                />
              </div>
            </div>
            {askPhone && (
              <div>
                <label className="block text-xs font-bold text-[#0f2d4a] mb-1">Celular do titular (com DDD)</label>
                <input
                  type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="(11) 91234-5678"
                  value={cardPhone} onChange={(e) => setCardPhone(maskPhone(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-500 text-sm focus:outline-none focus:border-[#0f2d4a] focus:ring-1 focus:ring-[#0f2d4a]/30 placeholder:text-zinc-600"
                />
                <p className="mt-1 text-[11px] text-zinc-600">O banco pede o celular para aprovar o pagamento.</p>
              </div>
            )}
            {isMensal ? (
              <p className="text-xs text-zinc-700">
                {mensalNote ?? `Cobrança de ${brl(priceCents)} por mês, renovada automaticamente.`}{trial ? "" : " Cancele quando quiser."}
              </p>
            ) : (
              <div>
                <label className="block text-xs font-bold text-[#0f2d4a] mb-1">Parcelas</label>
                <select
                  value={installments}
                  onChange={(e) => setInstallments(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-500 text-sm focus:outline-none focus:border-[#0f2d4a] focus:ring-1 focus:ring-[#0f2d4a]/30 bg-white text-zinc-900"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                    <option key={n} value={n}>
                      {n === 1 ? `À vista · ${brl(priceCents)}` : `${n}x de ${brl(priceCents / n)} sem juros`}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {error && <p className="text-red-500 text-xs text-center">{error}</p>}

        {/* Confiança no momento da hesitação: depoimento + garantia logo antes de pagar */}
        <div className="bg-[#f0fdfb] border border-[#32bcad]/40 rounded-xl px-4 py-3">
          <div className="flex gap-0.5 mb-1.5">
            {[...Array(5)].map((_, i) => (
              <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill="#f59e0b"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            ))}
          </div>
          <p className="text-xs text-zinc-800 leading-relaxed italic">&ldquo;{TESTIMONIALS[testimonialIdx].text}&rdquo;</p>
          <p className="text-xs font-bold text-[#0f2d4a] mt-1.5">— {TESTIMONIALS[testimonialIdx].name}, Aluno(a) do Rotina Clínica</p>
          <div className="mt-2.5 pt-2.5 border-t border-[#32bcad]/30 flex items-start gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-px"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
            <p className="text-xs text-emerald-800 leading-snug">
              <strong>Garantia de 7 dias:</strong> se não gostar, devolvemos 100%. <strong>+900 médicos</strong> já usam.
            </p>
          </div>
        </div>

        {/* Botão principal */}
        <button
          onClick={() => pay(selected)}
          disabled={loading}
          className={`w-full ${BTN_COLOR[selected]} disabled:opacity-60 text-white font-extrabold py-5 rounded-full transition-all text-base shadow-lg font-[family-name:var(--font-jakarta)]`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              {selected === "card" ? "Processando…" : "Aguarde…"}
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
              {trial ? "Começar meus 7 dias grátis" : `Pagar com ${selected === "pix" ? "PIX" : "cartão de crédito"}`}
            </span>
          )}
        </button>

        {!cardOnly && <button
          type="button"
          onClick={() => { setError(""); setSelected(selected === "card" ? "pix" : "card"); }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-[#0f2d4a]/60 bg-white text-[#0f2d4a] hover:bg-[#f0f5f9] transition-colors"
        >
          <span className="flex-shrink-0">{selected === "card" ? PIX_ICON : CARD_ICON}</span>
          <span className="min-w-0 text-left">
            <span className="block text-sm font-bold">
              {selected === "card" ? "Prefiro pagar com PIX" : "Prefiro pagar com cartão"}
            </span>
            {selected === "card" && isMensal && (
              <span className="block text-xs text-zinc-700">Renovação manual todo mês</span>
            )}
          </span>
        </button>}

        {/* Código de embaixador: discreto, para não mandar ninguém procurar cupom */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowAmbassador((v) => !v)}
            className="text-[11px] text-zinc-500 hover:text-zinc-700 transition-colors"
          >
            {showAmbassador ? "Ocultar código" : "Tenho um código de embaixador"}
          </button>
          {showAmbassador && (
            <input
              type="text"
              placeholder="Ex: ALUNO10"
              value={ambassadorCode}
              onChange={(e) => setAmbassadorCode(e.target.value.toUpperCase())}
              className="mt-2 w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-800 placeholder:text-zinc-600 uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-[#0f2d4a]/30"
              maxLength={20}
            />
          )}
        </div>

        {/* Selos de confiança */}
        <div className="flex items-center justify-center gap-4 pt-1 pb-0.5">
          <span className="flex items-center gap-1.5 text-[11px] text-zinc-700 font-medium">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0f2d4a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
            Pagamento seguro
          </span>
          <span className="text-zinc-400">|</span>
          <span className="flex items-center gap-1.5 text-[11px] text-zinc-700 font-medium">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#32bcad" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            Acesso imediato
          </span>
          <span className="text-zinc-400">|</span>
          <span className="flex items-center gap-1.5 text-[11px] text-zinc-700 font-medium">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#32bcad" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            +900 alunos
          </span>
        </div>
      </div>
    </>
  );
}
