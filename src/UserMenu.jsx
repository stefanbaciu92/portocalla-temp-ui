import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from './auth.jsx';

const LINKS = {
  guest: [['/login', 'Login / Sign up']],
  customer: [
    ['/profile', 'Profile'],
    ['/my-orders', 'My orders'],
  ],
  admin: [
    ['/admin/categories', 'Categories'],
    ['/admin/products', 'Products'],
    ['/admin/orders', 'Orders'],
  ],
};

function displayName(user) {
  if (user.role === 'guest') return 'Guest';
  return [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
}

export default function UserMenu() {
  const { user, logOut } = useAuth();
  const [open, setOpen] = useState(false);
  const container = useRef(null);

  // On a phone there is no hover, so a tap outside is what closes the menu
  useEffect(() => {
    if (!open) return;
    const closeIfOutside = (event) => {
      if (!container.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeIfOutside);
    return () => document.removeEventListener('pointerdown', closeIfOutside);
  }, [open]);

  if (!user) return null;

  const isMouse = (event) => event.pointerType === 'mouse';
  return (
    <div
      ref={container}
      className="user"
      onPointerEnter={(event) => isMouse(event) && setOpen(true)}
      onPointerLeave={(event) => isMouse(event) && setOpen(false)}
      onBlur={(event) => {
        if (event.relatedTarget && !container.current.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      {/* With a mouse the menu is already open from hovering, so a click keeps it open */}
      <button
        type="button"
        className="user-button"
        aria-expanded={open}
        onClick={(event) => setOpen(isMouse(event.nativeEvent) || !open)}
      >
        <span className="user-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="8.5" r="4" />
            <path d="M4 21a8 7 0 0 1 16 0z" />
          </svg>
        </span>
        <span className="user-name">{displayName(user)}</span>
      </button>
      {open && (
        <nav className="menu" aria-label="User menu">
          <div className="menu-items">
            {LINKS[user.role].map(([to, label]) => (
              <Link key={to} to={to} onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
            {user.role !== 'guest' && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  logOut();
                }}
              >
                Log out
              </button>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
