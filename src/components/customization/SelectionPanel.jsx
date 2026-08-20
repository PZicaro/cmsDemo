import React from "react";
import { motion } from "framer-motion";

export default function SelectionPanel({
    title,
    icon: Icon,
    items = [],
    selectedId,
    onSelect,
    emptyMessage,
    side = "left", 
    className = "",
}) {
    const isLeft = side === "left";
    const isRight = side === "right";

    return (
        <div
            className={`
        w-[300px] h-[450px] bg-white border border-dark flex flex-col
        ${isLeft ? "rounded-l-lg border-r-0 relative z-0" : ""}
        ${isRight ? "rounded-lg -ml-2 relative z-10 shadow-sm" : ""}
        ${className}
      `}
        >
            <div className="flex items-center gap-2 py-5 px-6">
                {Icon && <Icon className="w-5 h-5 text-dark" />}
                <span className="font-bold text-sm text-dark italic">{title}</span>
            </div>

            <ul className="flex flex-col gap-1 px-4 flex-1 overflow-y-auto overflow-x-hidden pb-4 custom-scrollbar">
                {items.length > 0 ? (
                    items.map((item, index) => {
                        const isSelected = item.id === selectedId;

                        return (
                            <motion.li
                                key={item.id}
                                initial={{ opacity: 0, x: -6 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.18, delay: index * 0.03 }}
                            >
                                <button
                                    onClick={() => onSelect(item.id)}
                                    className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors cursor-pointer ${isSelected
                                            ? "bg-primary/15 text-primary font-semibold"
                                            : "text-dark hover:bg-black/5"
                                        }`}
                                >
                                    {item.name}
                                </button>
                            </motion.li>
                        );
                    })
                ) : (
                    <p className="text-sm text-gray-400 px-3 py-2 italic">
                        {emptyMessage}
                    </p>
                )}
            </ul>
        </div>
    );
}