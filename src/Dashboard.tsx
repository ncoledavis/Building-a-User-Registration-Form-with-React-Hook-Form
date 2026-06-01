import { useState } from 'react';
import { getUsers, clearSession, ROLE_LABELS } from './store';
import type { RegisteredUser, View } from './store';

interface Props {
  currentUser: RegisteredUser;
  onNavigate: (view: View) => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// Warm-palette badge classes
const ROLE_BADGE: Record<string, string> = {
  developer:       'badge--amber',
  designer:        'badge--terra',
  product_manager: 'badge--orange',
};

export function Dashboard({ currentUser, onNavigate }: Props) {
  const [users] = useState<RegisteredUser[]>(() => getUsers());

  function handleLogout() {
    clearSession();
    onNavigate('login');
  }

  const devCount = users.filter((u) => u.role === 'developer').length;
  const designerCount = users.filter((u) => u.role === 'designer').length;
  const pmCount = users.filter((u) => u.role === 'product_manager').length;

  return (
    <div className="dashboard">
      {/* ── Nav ── */}
      <header className="nav">
        <div className="nav__brand">
          <div className="nav__logo-mark" aria-hidden="true">W</div>
          <span className="nav__name">Warmly</span>
        </div>

        <div className="nav__user">
          <div className="nav__user-info">
            <span className="nav__user-name">{currentUser.fullName}</span>
            <span className="nav__user-role">{ROLE_LABELS[currentUser.role]}</span>
          </div>
          <div className="avatar avatar--sm" aria-hidden="true">
            {getInitials(currentUser.fullName)}
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <main className="dashboard__body">

        {/* Page heading */}
        <div className="dashboard__heading">
          <h1 className="dashboard__title">Members Directory</h1>
          <p className="dashboard__subtitle">
            {users.length} {users.length === 1 ? 'person has' : 'people have'} joined Warmly so far.
          </p>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-card__value">{users.length}</span>
            <span className="stat-card__label">Total Members</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__value">{devCount}</span>
            <span className="stat-card__label">Developers</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__value">{designerCount}</span>
            <span className="stat-card__label">Designers</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__value">{pmCount}</span>
            <span className="stat-card__label">Product Managers</span>
          </div>
        </div>

        {/* Table */}
        <section className="table-section" aria-labelledby="users-heading">
          <div className="table-section__header">
            <div>
              <h2 id="users-heading" className="table-section__title">
                Registered Users
              </h2>
              <p className="table-section__count">{users.length} total</p>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => onNavigate('register')}
            >
              + Add User
            </button>
          </div>

          {users.length === 0 ? (
            <div className="table-empty">
              <p>No users registered yet. Be the first!</p>
            </div>
          ) : (
            <div className="table-wrapper" role="region" aria-label="Users table" tabIndex={0}>
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Member</th>
                    <th scope="col">Email</th>
                    <th scope="col">Role</th>
                    <th scope="col">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className={user.id === currentUser.id ? 'table__row--highlight' : ''}
                    >
                      <td>
                        <div className="user-cell">
                          <div className="avatar" aria-hidden="true">
                            {getInitials(user.fullName)}
                          </div>
                          <span className="user-cell__name">
                            {user.fullName}
                            {user.id === currentUser.id && (
                              <span className="you-badge">you</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="table__email">{user.email}</td>
                      <td>
                        <span className={`badge ${ROLE_BADGE[user.role] ?? ''}`}>
                          {ROLE_LABELS[user.role]}
                        </span>
                      </td>
                      <td className="table__date">{formatDate(user.registeredAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
