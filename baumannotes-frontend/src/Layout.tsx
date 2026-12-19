import { Outlet } from "react-router";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import "./Layout.css";

function Layout() {
    return (
        <div className="Layout">
            <Header />
            <main className="Layout-content">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}

export default Layout;
