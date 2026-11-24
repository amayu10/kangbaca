'use client';

import React, { useState } from 'react';
import { useStore } from '@/lib/data/StoreContext';
import AddAdminModal from '@/components/admin/AddAdminModal';
import UserAvatar from '@/components/UserAvatar';
import { formatShortDate } from '@/lib/utils/format';
import { Search, UserPlus, Shield, Trash2 } from 'lucide-react';

export default function AdminUsersPage() {
  const { users, currentUser, updateUserRole, deleteUser } = useStore();
  const [search, setSearch] = useState('');
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);

  const filteredUsers = users.filter(
    (u) => u.username.toLowerCase().includes(search.toLowerCase()) || (u.email && u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '9px 12px',
    background: '#111',
    border: '1px solid #333',
    borderRadius: 8,
    color: '#fff',
    fontSize: 12,
    outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: 0 }}>Pengguna &amp; Akses</h1>
          <p style={{ fontSize: 12, color: '#777', margin: '4px 0 0' }}>{users.length} akun terdaftar · kelola peran administrator</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddAdminModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#fff', color: '#000', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
        >
          <UserPlus size={14} />
          <span>Tambah Admin Baru</span>
        </button>
      </div>

      <div style={{ position: 'relative', width: 320, maxWidth: '100%' }}>
        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#555', pointerEvents: 'none' }} />
        <input type="text" placeholder="Cari username atau email pengguna..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
      </div>

      <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#111', borderBottom: '1px solid #1a1a1a' }}>
                <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>User</th>
                <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Email</th>
                <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Peran (Role)</th>
                <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Terdaftar</th>
                <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #151515', transition: 'background 0.1s' }} className="hover:bg-[#121212]">
                  <td style={{ padding: '10px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <UserAvatar src={u.avatar_url} alt={u.username} size={28} borderColor="#282828" />
                      <div style={{ fontWeight: 700, color: '#fff', fontSize: 13 }}>{u.username}</div>
                    </div>
                  </td>
                  <td style={{ padding: '10px 16px', color: '#888', fontSize: 12 }}>{u.email || '—'}</td>
                  <td style={{ padding: '10px 16px' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: 10,
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        background: u.role === 'admin' ? '#fbbf24' : '#222',
                        color: u.role === 'admin' ? '#000' : '#888',
                      }}
                    >
                      {u.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td style={{ padding: '10px 16px', color: '#666', fontSize: 12, whiteSpace: 'nowrap' }}>{u.created_at ? formatShortDate(u.created_at) : '—'}</td>
                  <td style={{ padding: '10px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {u.id !== currentUser?.id && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const newRole = u.role === 'admin' ? 'user' : 'admin';
                              if (confirm(`Ubah role ${u.username} menjadi ${newRole}?`)) updateUserRole(u.id, newRole);
                            }}
                            style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: '#141414', border: '1px solid #282828', borderRadius: 6, color: '#aaa', fontSize: 11, cursor: 'pointer' }}
                          >
                            <Shield size={11} />
                            <span>{u.role === 'admin' ? 'Jadikan User' : 'Jadikan Admin'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Hapus user ${u.username}?`)) deleteUser(u.id);
                            }}
                            style={{ padding: '4px 8px', background: '#1a1010', border: '1px solid #3a1a1a', borderRadius: 6, color: '#f87171', fontSize: 11, cursor: 'pointer' }}
                            title="Hapus user"
                          >
                            <Trash2 size={11} />
                          </button>
                        </>
                      )}
                      {currentUser && u.id === currentUser.id && <span style={{ fontSize: 11, color: '#555', fontStyle: 'italic' }}>Akun Anda</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddAdminModal && <AddAdminModal onClose={() => setShowAddAdminModal(false)} />}
    </div>
  );
}
