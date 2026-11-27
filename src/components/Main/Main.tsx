import LeftBlock from "./LeftBlock/LeftBlock"
import MiddleBlock from "./MiddleBlock/MiddleBlock"
import './Main.css'
import RightBlock from "./RightBlock/RightBlock";
import { useState } from "react";






function Main() {
    return (
        <div className="Main">
            <LeftBlock />
            <MiddleBlock />
            <RightBlock />
        </div>
    );
}

export default Main