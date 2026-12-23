import IndiceChoqueCalc from "../IndiceChoqueCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<IndiceChoqueCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Birkhahn RH, et al. Shock index as a predictor of significant injury in trauma patients.{" "}
              <em>Ann Emerg Med.</em> 2005;45(2):170–5.
            </p>
          </div>
        </CalcLayout>
  );
}
