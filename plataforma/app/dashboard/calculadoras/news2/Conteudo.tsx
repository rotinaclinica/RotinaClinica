import News2Calc from "../News2Calc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<News2Calc />}>
          <div className="px-1 space-y-2">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Nota:</span> Em pacientes com falência respiratória hipercápnica (ex: DPOC), utilizar a Escala 2 para SpO₂, com alvo de 88–92%.
            </p>
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referências:</span> Royal College of Physicians. National Early Warning Score (NEWS) 2. London: RCP, 2017. Calculator: National Early Warning Score (NEWS2) for acute illness in adults. <em>UpToDate.</em> 2024.
            </p>
          </div>
        </CalcLayout>
  );
}
