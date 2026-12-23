import { CursosHero, Numero } from "@/app/components/plataforma/ui";
import CalcLista from "./CalcLista";

export const dynamic = "force-dynamic";
export const metadata = { title: "Calculadoras · Rotina Clínica" };

const HeartIcon = () => (
  <img src="/images/calculadoras/coracao.png" alt="coração" className="w-full h-full object-contain scale-[2.0]" />
);

const LungIcon = () => (
  <img src="/images/calculadoras/pulmao.png" alt="pulmão" className="w-full h-full object-contain scale-[2.0]" />
);

const TevIcon = () => (
  <img src="/images/calculadoras/trombo.png" alt="trombose" className="w-full h-full object-contain scale-[1.3]" />
);

const NeuroIcon = () => (
  <img src="/images/calculadoras/cerebro.png" alt="cérebro" className="w-full h-full object-contain scale-[1.3]" />
);

const SepsisIcon = () => (
  <img src="/images/calculadoras/sepsis.png" alt="sepse" className="w-full h-full object-contain scale-[1.4]" />
);

const News2Icon = () => (
  <img src="/images/calculadoras/news.png" alt="NEWS2" className="w-full h-full object-contain scale-[1.4]" />
);

const FigadoIcon = () => (
  <img src="/images/calculadoras/figado.png" alt="fígado" className="w-full h-full object-contain" />
);

const NoraIcon = () => (
  <img src="/images/calculadoras/noradrenalina.png" alt="noradrenalina" className="w-full h-full object-contain" />
);

const DobuIcon = () => (
  <img src="/images/calculadoras/dobutamina.png" alt="dobutamina" className="w-full h-full object-contain" />
);

const IsrIcon = () => (
  <img src="/images/calculadoras/isr.png" alt="ISR" className="w-full h-full object-contain scale-[1.3]" />
);

const QuatroTsIcon = () => (
  <img src="/images/calculadoras/heparina.png" alt="heparina" className="w-full h-full object-contain" />
);

const AguaLivreIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
    <path d="M20 4 C20 4 8 18 8 26 a12 12 0 0 0 24 0 C32 18 20 4 20 4Z" fill="#3db8d4" opacity="0.85"/>
    <path d="M14 27 C14 30.3 16.7 33 20 33" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
);

const BradenIcon = () => (
  <img src="/images/calculadoras/lesao-pressao.png" alt="lesão por pressão" className="w-full h-full object-contain" />
);

const CentorIcon = () => (
  <img src="/images/calculadoras/faringite.png" alt="faringite" className="w-full h-full object-contain scale-[1.2]" />
);

const CALCULADORAS = [
  // — Cardiologia (ícone coração) —
  {
    slug: "prevent",
    nome: "PREVENT — AHA 2023",
    descricao: "Risco cardiovascular total em 10 anos",
    especialidade: "Cardiologia",
    iconBg: "bg-[#0a1628]",
    icon: <HeartIcon />,
    beta: true,
  },
  {
    slug: "chadsvasc",
    nome: "CHA₂DS₂-VA",
    descricao: "Risco de AVC em fibrilação atrial",
    especialidade: "Cardiologia",
    iconBg: "bg-[#0a1628]",
    icon: <HeartIcon />,
  },
  {
    slug: "hasbled",
    nome: "HAS-BLED",
    descricao: "Risco de sangramento maior em anticoagulados",
    especialidade: "Cardiologia",
    iconBg: "bg-[#0a1628]",
    icon: <HeartIcon />,
  },
  {
    slug: "heart-score",
    nome: "HEART Score",
    descricao: "Estratificação de risco em dor torácica",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <HeartIcon />,
  },
  // — Pneumologia (ícone pulmão) —
  {
    slug: "curb-65",
    nome: "CURB-65",
    descricao: "Gravidade da pneumonia adquirida na comunidade",
    especialidade: "Pneumologia",
    iconBg: "bg-[#0a1628]",
    icon: <LungIcon />,
  },
  {
    slug: "psi-port",
    nome: "PSI/PORT",
    descricao: "Pneumonia Severity Index — avaliação completa",
    especialidade: "Pneumologia",
    iconBg: "bg-[#0a1628]",
    icon: <LungIcon />,
  },
  {
    slug: "crb-65",
    nome: "CRB-65",
    descricao: "Gravidade da pneumonia — sem exame laboratorial",
    especialidade: "Pneumologia",
    iconBg: "bg-[#0a1628]",
    icon: <LungIcon />,
  },
  {
    slug: "wells-tep",
    nome: "Wells TEP",
    descricao: "Probabilidade pré-teste de tromboembolismo pulmonar",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <LungIcon />,
  },
  // — Pneumologia / UTI —
  {
    slug: "pf-ratio",
    nome: "Relação P/F",
    descricao: "Índice de Horowitz — classificação de SDRA pelo Critério de Berlim",
    especialidade: "Pneumologia/UTI",
    iconBg: "bg-[#0a1628]",
    icon: <LungIcon />,
  },
  // — Sepse / Monitoramento (ícone sepse) —
  {
    slug: "news2",
    nome: "NEWS2",
    descricao: "National Early Warning Score 2",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <News2Icon />,
  },
  {
    slug: "qsofa",
    nome: "qSOFA",
    descricao: "Triagem rápida de sepse à beira-leito",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <SepsisIcon />,
  },
  {
    slug: "sofa",
    nome: "SOFA",
    descricao: "Avaliação sequencial de disfunção orgânica em sepse",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <SepsisIcon />,
  },
  {
    slug: "indice-choque",
    nome: "Índice de Choque",
    descricao: "FC ÷ PAS — triagem rápida de instabilidade hemodinâmica",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <SepsisIcon />,
  },
  // — Tromboembolismo Venoso (ícone trombo) —
  {
    slug: "wells-tvp",
    nome: "Wells TVP",
    descricao: "Probabilidade pré-teste de trombose venosa profunda",
    especialidade: "Clínica Médica",
    iconBg: "bg-[#0a1628]",
    icon: <TevIcon />,
  },
  {
    slug: "padua",
    nome: "Score de Pádua",
    descricao: "Risco de TEV em pacientes clínicos internados",
    especialidade: "Clínica Médica",
    iconBg: "bg-[#0a1628]",
    icon: <TevIcon />,
  },
  // — Cardiologia / Eletrofisiologia —
  {
    slug: "qtc",
    nome: "QTc — Bazett",
    descricao: "Intervalo QT corrigido pela frequência cardíaca",
    especialidade: "Cardiologia",
    iconBg: "bg-[#0a1628]",
    icon: <HeartIcon />,
  },
  // — Neurologia (ícone cérebro) —
  {
    slug: "glasgow",
    nome: "Glasgow",
    descricao: "Avaliação do nível de consciência",
    especialidade: "Urgência/Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <NeuroIcon />,
  },
  // — Emergência / Drogas (ícones ISR, dobutamina, noradrenalina) —
  {
    slug: "isr",
    nome: "Intubação em Sequência Rápida",
    descricao: "Doses de analgesia, sedação e BNM pelo peso",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <IsrIcon />,
  },
  {
    slug: "dobutamina",
    nome: "Dobutamina",
    descricao: "Dose em mcg/kg/min a partir da vazão em mL/h",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <DobuIcon />,
  },
  {
    slug: "noradrenalina",
    nome: "Noradrenalina",
    descricao: "Dose em mcg/kg/min a partir da vazão em mL/h",
    especialidade: "Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <NoraIcon />,
  },
  {
    slug: "reconstituicao",
    nome: "Reconstituição e Diluição",
    descricao: "Saiba a concentração após reconstituição e diluição de qualquer medicação",
    especialidade: "Clínica Médica/Emergência",
    iconBg: "bg-[#0a1628]",
    icon: <NoraIcon />,
  },
  // — Infectologia (ícone faringite) —
  {
    slug: "centor-mcisaac",
    nome: "Centor / McIsaac",
    descricao: "Probabilidade de faringite bacteriana por Streptococcus A",
    especialidade: "Infectologia",
    iconBg: "bg-[#0a1628]",
    icon: <CentorIcon />,
  },
  // — Nefrologia —
  {
    slug: "ckd-epi",
    nome: "CKD-EPI 2021",
    descricao: "Taxa de Filtração Glomerular estimada (TFGe)",
    especialidade: "Nefrologia",
    iconBg: "bg-[#0a1628]",
    icon: <img src="/images/calculadoras/ckd-epi.png" alt="rim" className="w-full h-full object-contain scale-[2.0]" />,
  },
  // — Clínica Geral / Nutricional —
  {
    slug: "imc",
    nome: "IMC",
    descricao: "Índice de Massa Corporal — peso, altura e categoria nutricional",
    especialidade: "Clínica Geral",
    iconBg: "bg-[#0a1628]",
    icon: <img src="/images/calculadoras/imc.png" alt="IMC" className="w-full h-full object-contain" />,
  },
  // — Hematologia —
  {
    slug: "4ts",
    nome: "Score 4Ts — TIH",
    descricao: "Probabilidade de trombocitopenia induzida por heparina",
    especialidade: "Hematologia",
    iconBg: "bg-[#0a1628]",
    icon: <QuatroTsIcon />,
  },
  // — Nefrologia / Hidroeletrolítico —
  {
    slug: "anion-gap",
    nome: "Ânion Gap",
    descricao: "AG sérico com correção opcional pela albumina",
    especialidade: "Nefrologia",
    iconBg: "bg-[#0a1628]",
    icon: <img src="/images/calculadoras/ckd-epi.png" alt="rim" className="w-full h-full object-contain scale-[2.0]" />,
  },
  {
    slug: "agua-livre",
    nome: "Déficit de Água Livre",
    descricao: "Reposição hídrica na hipernatremia",
    especialidade: "Nefrologia",
    iconBg: "bg-[#0a1628]",
    icon: <AguaLivreIcon />,
  },
  // — Clínica Geral / Cuidados —
  {
    slug: "braden",
    nome: "Escala de Braden",
    descricao: "Risco de lesão por pressão em adultos internados",
    especialidade: "Clínica Médica",
    iconBg: "bg-[#0a1628]",
    icon: <BradenIcon />,
  },
  // — Gastroenterologia / Hepatologia (ícone fígado) —
  {
    slug: "child-pugh",
    nome: "Child-Pugh",
    descricao: "Determina gravidade e sobrevida em 1 e 2 anos",
    especialidade: "Gastroenterologia",
    iconBg: "bg-[#0a1628]",
    icon: <FigadoIcon />,
  },
  {
    slug: "meld-na",
    nome: "MELD-Na",
    descricao: "Priorização em transplante hepático",
    especialidade: "Gastroenterologia",
    iconBg: "bg-[#0a1628]",
    icon: <FigadoIcon />,
  },
];

export default function CalculadorasPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard", rotulo: "Início" }}
        eyebrow="No plantão"
        titulo="Calculadoras e"
        destaque="escores."
        texto="Os escores e calculadoras mais utilizados na prática clínica, prontos para a beira do leito."
      >
        <div className="mt-6">
          <Numero valor={CALCULADORAS.length} rotulo="calculadoras" />
        </div>
      </CursosHero>

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <CalcLista
          calculadoras={CALCULADORAS.map(({ slug, nome, descricao, especialidade, icon, ...resto }) => ({
            slug, nome, descricao, especialidade, icon, beta: "beta" in resto && Boolean(resto.beta),
          }))}
        />
      </main>
    </div>
  );
}
