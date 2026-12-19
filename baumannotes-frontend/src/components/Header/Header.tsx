import { Button } from '../ui/button';
import './Header.css';
import { Link } from "react-router"
import { useAuth } from '@/providers/AuthProvider/AuthProvider';


function Header() {
    const { user, isAuthLoading, logout } = useAuth();


    return (
        <header className='main-header'>
            <Link to={'/'}>
                <div className="logo">
                    <img src="public\favicon.png" alt="" width="45px"/>
                    <h2>BaumanNotes</h2>
                </div>
            </Link>
            <div className="headerButtons">
                <div className="headerName">{user ? isAuthLoading? ("Загрузка") : (user.login) : ("")}</div>
                <Link to={'/settings'}>
                    <Button variant="outline" size="icon" className="settings_button">Настройки</Button>
                </Link>
                {user? (
                        <Button variant="destructive" 
                                className="profile_button"
                                onClick={logout}>
                            Выйти
                        </Button>
                ) : (
                    <Link to={'/login'}>
                        <Button variant="destructive" 
                            className="profile_button">
                            Войти
                        </Button>
                    </Link>
                )}
                
            </div>
        </header>
    )
}

export default Header