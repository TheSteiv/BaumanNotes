import './LoginPage.css';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../providers/AuthProvider/AuthProvider';
import { GroupSelect } from "@/components/GroupSelect/GroupSelect";

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [bmstuGroupId, setBmstuGroupId] = useState<string>('');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isRegister) {
        await register(username.trim(), password, bmstuGroupId || undefined);
      } else {
        await login(username.trim(), password);
      }
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Ошибка авторизации');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <form className="AuthBlock" onSubmit={handleSubmit}>

        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder='Имя пользователя'
          required
          className='login_inp'
        />

        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder='Пароль'
          required
          className='password_inp'
        />

        {isRegister && (
          <GroupSelect onSelect={(groupUuid) => setBmstuGroupId(groupUuid)} />
        )}
        
        {error && (
          <p className="auth-error" style={{ color: '#ff4d4f', margin: '8px 0 0', fontSize: '14px' }}>
            {error}
          </p>
        )}

        <button type="submit" className="login-btn" disabled={isLoading}>
          {isLoading
            ? 'Загрузка...'
            : isRegister
            ? 'Зарегистрироваться'
            : 'Войти'}
        </button>
      </form>

      <button
        type="button"
        className="register-btn"
        onClick={() => {
          setIsRegister(!isRegister);
          setError('');
        }}
      >
        {isRegister ? 'Уже есть аккаунт? Войти' : 'Зарегистрироваться'}
      </button>
    </div>
  );
}

export default LoginPage;
