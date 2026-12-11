import Layout from '../../Layout';
import Header from '../Header/Header';
import Main from '../../pages/Main/Main';
import SettingsPage from '../../pages/SettingsPage/SettingsPage';
import LoginPage from '../../pages/LoginPage/LoginPage';
import './App.css';
import { Navigate, Route, Routes } from 'react-router';
import { PopupProvider } from "../../providers/PopupProvider/PopupContext";

function App() {
  return (
    <PopupProvider>
      <Routes>
          <Route element={<Layout />}>
            <Route index element={<Main />} />
            <Route path='/settings' element={<SettingsPage />} />
            <Route path='/login' element={<LoginPage />} />
          </Route>
      </Routes>
    </PopupProvider>
  );
}

export default App