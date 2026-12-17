import { NavLink } from 'react-router-dom';
import { Home, CalendarDays, Dumbbell, BarChart3 } from 'lucide-react';
import './Navbar.css';

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/plan', label: 'Plan', icon: CalendarDays },
  { to: '/equipment', label: 'Equipment', icon: Dumbbell },
  { to: '/history', label: 'History', icon: BarChart3 },
];

export default function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="navbar-inner">
        {/* Brand Logo (shown on desktop top bar) */}
        <NavLink to="/" className="navbar-brand" end>
          <span className="brand-icon">
            <Dumbbell size={20} />
          </span>
          <span className="brand-text">
            IRON<span className="text-gold">PULSE</span>
          </span>
        </NavLink>

        {/* Navigation Links */}
        <div className="navbar-links">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={20} className="nav-icon" />
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}