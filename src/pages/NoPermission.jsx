import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function NoPermission() {

  const navigate = useNavigate();

  return (
    <div className=" min-h-[80vh] flex items-center justify-center  ">

      <div className="relative w-full max-w-lg overflow-hidden rounded-[32px] bg-white border border-gray-100 shadow-[0_20px_80px_rgba(0,0,0,0.08)]">

        {/* Barra topo */}
        <div className="h-2 w-full bg-gradient-to-r from-red-500 via-red-400 to-red-300" />

        <div className="px-10 py-14 text-center">

          {/* Ícone */}
          <div className="relative mx-auto mb-8 w-32 h-32 flex items-center justify-center">

            <div className="absolute inset-0 rounded-full bg-red-100 animate-pulse" />

            <div className="relative w-24 h-24 rounded-full bg-white shadow-lg border border-red-100 flex items-center justify-center">
              <ShieldAlert className="w-12 h-12 text-red-500" />
            </div>

          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-500 border border-red-100 rounded-full px-4 py-1 text-sm font-semibold mb-5">
            ACESSO RESTRITO
          </div>

          <h1 className="text-2xl font-black tracking-tight text-gray-900 mb-4">
            Acesso Negado
          </h1>

          <p className="text-gray-500 text-lg leading-8 max-w-md mx-auto">
            Seu acesso ao sistema ainda está pendente de aprovação.
            Aguarde a liberação por um administrador.
          </p>

        </div>

      </div>

    </div>
  );
}