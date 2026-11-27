import React, { createContext, useContext, useState } from "react";
import { createPortal } from "react-dom";
import "./PopupWindow.css";

type PopupContextType = {
    openPopup: (content: React.ReactNode) => void;
    closePopup: () => void;
};  

const PopupContext = createContext<PopupContextType | null>(null);

export function PopupProvider({ children }: { children: React.ReactNode }) {
    const [content, setContent] = useState<React.ReactNode | null>(null);

    const openPopup = (newContent: React.ReactNode) => setContent(newContent);
    const closePopup = () => setContent(null);

    let popupElement = null;
    if (content !== null) {
        popupElement = createPortal(
         //createPortal позволяет отрендерить дочерние элементы в любой 
         // другой DOM-узел за пределами иерархии родительского компонента.
        <div className="popupOverlay" onClick={closePopup}>
            <div className="popup" onClick={(e) => e.stopPropagation()}> 
                {/*stopPropagation чтобы не закрывался при нажатии на окно*/}
                <button className="closePopupBtn" onClick={closePopup}>✕</button>
                <div className="popupContent">{content}</div>
            </div>
        </div>,
        document.body
        /* Рендерим попап прямо в <body>, чтобы никакие стили родителей его не обрезали */
        );
    }

    return (
        <PopupContext.Provider value={{ openPopup, closePopup }}>
            {children}
            {popupElement}
        </PopupContext.Provider>
    );
}

export function usePopup() {
    const context = useContext(PopupContext);
    if (!context) {
        throw new Error("usePopup должен использоваться внутри PopupProvider");
    }
    return context;
}