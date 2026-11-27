import "./PopupWindow.css"

type MyComponentProps = {
  children: React.ReactNode;
};

export function PopupWindow({ children }: MyComponentProps){
    return (
        <div className="popupOverlay">
            <div className="popup">
                {children}
            </div>
        </div>
    )
}