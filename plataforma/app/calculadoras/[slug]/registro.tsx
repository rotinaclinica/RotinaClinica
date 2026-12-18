// Calculadoras abertas: o mesmo conteúdo do painel do assinante, sem login.
// As travadas NÃO entram aqui, para o código delas não ir para o navegador de quem não assina.
import type { ComponentType } from "react";
import Glasgow from "@/app/dashboard/calculadoras/glasgow/Conteudo";
import Qsofa from "@/app/dashboard/calculadoras/qsofa/Conteudo";
import Sofa from "@/app/dashboard/calculadoras/sofa/Conteudo";
import News2 from "@/app/dashboard/calculadoras/news2/Conteudo";
import HeartScore from "@/app/dashboard/calculadoras/heart-score/Conteudo";
import IndiceChoque from "@/app/dashboard/calculadoras/indice-choque/Conteudo";
import Curb65 from "@/app/dashboard/calculadoras/curb-65/Conteudo";
import Crb65 from "@/app/dashboard/calculadoras/crb-65/Conteudo";
import PsiPort from "@/app/dashboard/calculadoras/psi-port/Conteudo";
import PfRatio from "@/app/dashboard/calculadoras/pf-ratio/Conteudo";
import WellsTep from "@/app/dashboard/calculadoras/wells-tep/Conteudo";
import WellsTvp from "@/app/dashboard/calculadoras/wells-tvp/Conteudo";
import Padua from "@/app/dashboard/calculadoras/padua/Conteudo";
import Chadsvasc from "@/app/dashboard/calculadoras/chadsvasc/Conteudo";
import Hasbled from "@/app/dashboard/calculadoras/hasbled/Conteudo";
import Qtc from "@/app/dashboard/calculadoras/qtc/Conteudo";
import CkdEpi from "@/app/dashboard/calculadoras/ckd-epi/Conteudo";
import ChildPugh from "@/app/dashboard/calculadoras/child-pugh/Conteudo";
import MeldNa from "@/app/dashboard/calculadoras/meld-na/Conteudo";
import AnionGap from "@/app/dashboard/calculadoras/anion-gap/Conteudo";
import CentorMcisaac from "@/app/dashboard/calculadoras/centor-mcisaac/Conteudo";
import Imc from "@/app/dashboard/calculadoras/imc/Conteudo";
import Braden from "@/app/dashboard/calculadoras/braden/Conteudo";

export const CONTEUDO_ABERTO: Record<string, ComponentType> = {
  glasgow: Glasgow,
  qsofa: Qsofa,
  sofa: Sofa,
  news2: News2,
  "heart-score": HeartScore,
  "indice-choque": IndiceChoque,
  "curb-65": Curb65,
  "crb-65": Crb65,
  "psi-port": PsiPort,
  "pf-ratio": PfRatio,
  "wells-tep": WellsTep,
  "wells-tvp": WellsTvp,
  padua: Padua,
  chadsvasc: Chadsvasc,
  hasbled: Hasbled,
  qtc: Qtc,
  "ckd-epi": CkdEpi,
  "child-pugh": ChildPugh,
  "meld-na": MeldNa,
  "anion-gap": AnionGap,
  "centor-mcisaac": CentorMcisaac,
  imc: Imc,
  braden: Braden,
};
