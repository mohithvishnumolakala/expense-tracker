import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar" data-testid="navbar">
      <span className="navbar-title">Expense Tracker</span>
      <div className="navbar-links">
        <NavLink to="/" end data-testid="nav-dashboard">Dashboard</NavLink>
        <NavLink to="/expenses" data-testid="nav-expenses">Expenses</NavLink>
        <NavLink to="/settings" data-testid="nav-settings">Settings</NavLink>
      </div>
      <div className="navbar-user">
        <span data-testid="nav-user-name">{user.name}</span>
        <button type="button" className="btn btn-secondary" onClick={logout} data-testid="logout-button">
          Log out
        </button>
      </div>
    </nav>
  );
}
