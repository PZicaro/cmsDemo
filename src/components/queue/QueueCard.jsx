import React, { useEffect } from "react";

export default function QueueCard({
  item,
  onApprove,
  onReject,
  isBeingRejected,
  isOthersDisabled,
  showActions,
}) {
  if (!item) return null;


  const getStatusColor = (status) => {
    if (status === "approved") return "bg-success";
    if (status === "rejected") return "bg-danger";
    if (status === "pending_deletion") return "bg-danger";
    return "bg-warning";
  };

  useEffect(() => {
    console.log("item", item.status);
  }, [item]);

  const isPendingDeletion = item.status === "pending_deletion";
  const canShowActions =
    showActions &&
    (item.status === "pending" || isPendingDeletion);

  return (
    <div
      className={`relative bg-white border border-dark rounded-2xl p-6 shadow-sm transition-all duration-300 
        ${
          isOthersDisabled
            ? "opacity-20 pointer-events-none grayscale"
            : "opacity-100"
        } 
        ${
          isBeingRejected
            ? "ring-2 ring-danger/20 border-danger shadow-md scale-[1.01]"
            : ""
        }`}
    >
      <div
        className={`absolute top-5 right-6 w-3 h-3 rounded-full ${getStatusColor(
          item.status
        )} shadow-sm`}
      />

      <div className="space-y-1 mb-4">
        <h3 className="text-lg font-bold text-dark font-sans">
          {item.type === "product"
            ? item.title
            : item.componentTitle || "Sem título"}
        </h3>

        <p className="text-xs text-primary font-medium italic font-sans">
          {item.type} |{" "}
          {item.author
            ? `Enviado por ${item.author}`
            : "Solicitado em"}{" "}
          | {item.date}
        </p>

        {isPendingDeletion && (
          <div className="mt-2 inline-flex items-center px-3 py-1 rounded-xl bg-danger/10 border border-danger/20 text-danger text-xs font-bold">
             Este item está marcado para exclusão
          </div>
        )}
      </div>

      <p className="text-sm text-primary/80 max-w-2xl mb-6 leading-relaxed font-sans">
        {item.description}
      </p>

      <div className="flex justify-end gap-3 font-sans">
        <button className="px-6 py-2 border border-dark rounded-xl text-sm font-bold text-dark hover:bg-black/5 transition-colors cursor-pointer">
          Detalhes
        </button>

        {canShowActions && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReject();
              }}
              className={`px-6 py-2 bg-danger text-white rounded-xl text-sm font-bold hover:opacity-90 transition-all cursor-pointer ${
                isBeingRejected ? "ring-4 ring-danger/10" : ""
              }`}
            >
              {
              isPendingDeletion
                ? "Cancelar exclusão"
                : "Rejeitar"
                }
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onApprove();
              }}
              className="px-6 py-2 bg-success text-white rounded-xl text-sm font-bold hover:opacity-90 transition-all cursor-pointer"
            >

              {
              isPendingDeletion
                ? "Confirmar exclusão"
                : "Aprovar"
                }
            </button>
          </>
        )}
        {item.status === "approved" && (
          <div className="px-6 py-2 bg-success/10 text-success border border-success/20 rounded-xl text-sm font-bold italic">
            Concluído
          </div>
        )}

        {item.status === "rejected" && (
          <div className="px-6 py-2 bg-danger/10 text-danger border border-danger/20 rounded-xl text-sm font-bold italic">
            Rejeitado
          </div>
        )}
      </div>
    </div>
  );
}