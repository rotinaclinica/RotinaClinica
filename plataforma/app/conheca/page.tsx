import Navbar from "@/app/components/Navbar";
import Link from "next/link";
import Reveal from "@/app/_components/home/Reveal";
import { PageHero, Marquee, SectionHeading, CtaBand, SiteFooter, DISPLAY, JAKARTA, Seta, BTN_NAVY } from "@/app/_components/site/ui";
import TurmaCarousel from "@/app/components/TurmaCarousel";
import { shareMeta } from "@/lib/seo";

export const metadata = {
  title: "Conheça a plataforma",
  description:
    "Conheça o Rotina Clínica: a plataforma completa para o médico generalista e o estudante — prescrições, calculadoras, cursos e materiais para a rotina no plantão, na UBS e na emergência.",
  ...shareMeta(
    "/conheca",
    "Conheça a plataforma do Rotina Clínica",
    "Prescrições, calculadoras, cursos e materiais para o médico generalista e o estudante no plantão, na UBS e na emergência."
  ),
};

export default function ConhecaPage() {
  return (
    <main data-theme="light" className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      <PageHero
        pill="Sobre nós"
        title="Conheça o"
        highlight="Rotina Clínica"
        subtitle="Nosso objetivo é encurtar a distância entre a teoria e a prática médica. Conheça a história, a missão e os valores de quem está com você no plantão."
      />

      <Marquee items={["Inovação", "Eficiência", "Qualidade", "Comprometimento", "Integridade"]} />

      {/* Missão, valores, conexão */}
      <section className="px-4 sm:px-6 py-16 sm:py-24 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          <Reveal className="md:row-span-2">
            <div className="relative h-full overflow-hidden rounded-[2rem] bg-[#0f2d4a] text-white p-7 sm:p-10 flex flex-col justify-between min-h-[300px]">
              <div aria-hidden="true" className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#3db8d4]/25 blur-3xl" />
              <span className="relative text-[#3db8d4] text-sm font-bold tracking-widest uppercase">Nossa missão</span>
              <p className={`relative mt-8 ${JAKARTA} text-2xl sm:text-3xl font-extrabold leading-snug`}>
                Promover a educação médica através de casos clínicos reais, embasamento teórico com referências consolidadas e atuais, além da experiência clínica do dia a dia.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="h-full rounded-[2rem] bg-[#3db8d4] text-[#0f2d4a] p-7 sm:p-8">
              <span className="text-sm font-bold tracking-widest uppercase">Nossos valores</span>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Inovação", "Eficiência", "Qualidade", "Comprometimento", "Integridade"].map((v) => (
                  <span key={v} className="bg-white/70 text-[#0f2d4a] text-sm font-bold px-4 py-2 rounded-full">{v}</span>
                ))}
              </div>
              <p className="mt-5 text-[#0f2d4a]/80 leading-relaxed">Esses são os pilares que guiam cada conteúdo, cada curso e cada interação com a nossa comunidade.</p>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="h-full rounded-[2rem] bg-[#1a6aad] text-white p-7 sm:p-8">
              <h2 className={`${DISPLAY} text-2xl sm:text-3xl`}>Nós já estivemos no seu lugar</h2>
              <p className="mt-3 text-[#cfe8f7] leading-relaxed">Sabemos exatamente quais dúvidas e dificuldades fazem parte da sua rotina. Conte com a gente para te ajudar nessa!</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Equipe */}
      <section className="px-4 sm:px-6 py-16 sm:py-24 bg-[#eef6fb]">
        <div className="max-w-6xl mx-auto">
          <SectionHeading eyebrow="Nossa equipe" title="Quem está" highlight="com você no plantão" />
          <div className="space-y-6">
            {[
              {
                nome: "Lucas",
                fotos: [["/images/LUCAS%20AULA.jpg", "object-center"], ["/images/Lucas%20USG.jpeg", "object-center"]],
                itens: ["Especialista em Clínica Médica pelo HUCAM/UFES.", "Residente de Geriatria (R4).", "Atuação em rotina de enfermaria, PS e UPA.", "Experiência como professor universitário."],
              },
              {
                nome: "Yan",
                fotos: [["/images/YAN%20AULA.jpg", "object-top"], ["/images/Yan%20procedimento%20(1).jpeg", "object-top"]],
                itens: ["Especialista em Clínica Médica pelo HUCAM/UFES.", "Residente de Endocrinologia (R3).", "Atuação em PS, UPA, Emergência e UTI.", "Concursado pelo EBSERH — PS do HUCAM."],
              },
            ].map((p, i) => (
              <Reveal key={p.nome}>
                <div className={`rounded-[2rem] bg-white p-4 sm:p-6 flex flex-col ${i % 2 ? "md:flex-row-reverse" : "md:flex-row"} gap-6 md:items-center shadow-[0_20px_50px_-30px_rgba(15,45,74,0.4)]`}>
                  <div className="grid grid-cols-2 gap-3 md:w-[52%] shrink-0">
                    {p.fotos.map(([src, pos], k) => (
                      <div key={src} className={`h-56 sm:h-80 rounded-[1.5rem] overflow-hidden bg-gradient-to-br from-[#3db8d4] to-[#1a6aad] ${k === 1 ? "md:translate-y-6" : ""}`}>
                        <img src={src} alt={p.nome} className={`w-full h-full object-cover ${pos}`} />
                      </div>
                    ))}
                  </div>
                  <div className="px-2 pb-2 md:px-4">
                    <h3 className={`${DISPLAY} text-5xl sm:text-6xl text-[#0f2d4a]`}>{p.nome}</h3>
                    <ul className="mt-5 space-y-3">
                      {p.itens.map((item) => (
                        <li key={item} className="flex items-start gap-3 text-base text-[#334e68] leading-relaxed">
                          <span className="shrink-0 mt-1 w-5 h-5 rounded-full bg-[#3db8d4] text-[#0f2d4a] flex items-center justify-center">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-6">
            <div className="rounded-[2rem] overflow-hidden shadow-[0_30px_60px_-30px_rgba(15,45,74,0.5)]">
              <img src="/images/FOTO%20LUCAS%20E%20YAN.jpg" alt="Lucas e Yan" className="w-full h-72 sm:h-[28rem] object-cover object-center" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Álbum de turmas */}
      <section className="px-4 sm:px-6 py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <TurmaCarousel />
        </div>
      </section>

      <CtaBand flushTop title={<>Venha fazer parte<br />da comunidade</>} subtitle="Condutas, modelos de evolução e calculadoras liberados por 7 dias, sem compromisso.">
        <Link href="/teste?utm_source=site&utm_medium=conheca&utm_campaign=teste-gratis" className={BTN_NAVY}>
          Testar grátis por 7 dias
          <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
        </Link>
      </CtaBand>

      <SiteFooter />
    </main>
  );
}
