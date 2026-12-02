import { useState } from 'react';
import Auth from './Auth.jsx';
import Todos from './Todos.jsx';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'));

  const logout = () => {
    localStorage.removeItem('token');
    setLoggedIn(false);
  };

  return loggedIn
    ? <Todos onLogout={logout} />
    : <Auth onLogin={() => setLoggedIn(true)} />;
}
