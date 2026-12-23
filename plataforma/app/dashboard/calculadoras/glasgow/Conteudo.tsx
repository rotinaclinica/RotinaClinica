import GlasgowCalc from "../GlasgowCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<GlasgowCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Teasdale G, Jennett B. Assessment of coma and impaired consciousness.{" "}
              <em>Lancet.</em> 1974;2(7872):81–84.
            </p>
          </div>
        </CalcLayout>
  );
}
