'use client';
import { authClient } from '@/lib/auth/client';
import { redirect } from 'next/navigation';
import { useEffect, useState } from 'react';

// Types based on our backend schemas
interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role?: string;
  createdAt: string;
}

interface Organization {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  createdAt: string;
  member_count: number;
}

interface AdminStats {
  total_users: number;
  total_organizations: number;
  total_members: number;
  pending_invitations: number;
  recent_signups: number;
  active_sessions: number;
}

export default function AdminPage() {
  const { data: session } = authClient.useSession();
  const [activeTab, setActiveTab] = useState('stats');
  const [users, setUsers] = useState<User[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Form states
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    emailVerified: false
  });
  const [newOrgForm, setNewOrgForm] = useState({
    name: '',
    slug: ''
  });
  const [editOrgForm, setEditOrgForm] = useState({
    id: '',
    name: '',
    logo: ''
  });
  const [editingOrgId, setEditingOrgId] = useState<string>('');
  const [addMemberForm, setAddMemberForm] = useState({
    userId: '',
    organizationId: '',
    role: 'member'
  });

  const checkAdminPermissions = () => {
    // Check if user has admin permissions
    const adminEmails = [
      'admin@example.com',
      'nishesh@gmail.com',  // Add your email here
      // Add other admin emails here
    ];
    
    const isAdmin = session?.user?.email && (
      adminEmails.includes(session.user.email) ||
      session.user.email.includes('admin') ||
      session.user.role === 'admin'
    );
    
    if (!isAdmin) {
      setAccessDenied(true);
    }
  };

  // Ensure component is mounted
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    if (session === null) {
      // Store the intended destination
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('redirectAfterAuth', '/admin');
      }
      redirect('/auth/sign-in');
    }
    
    // Check if user has admin permissions
    if (session) {
      checkAdminPermissions();
    }
  }, [session, mounted]);

  // Load data when tab changes - always define this useEffect
  useEffect(() => {
    if (mounted && session && !accessDenied) {
      if (activeTab === 'stats') loadStats();
      if (activeTab === 'users') loadUsers();
      if (activeTab === 'organizations') loadOrganizations();
      if (activeTab === 'members') {
        // Load both users and organizations for the dropdown menus
        loadUsers();
        loadOrganizations();
      }
      if (activeTab === 'org-members') {
        // Load organizations for the filter dropdown
        loadOrganizations();
        setMembers([]);
        setSelectedOrgId('');
      }
    }
  }, [activeTab, mounted, session, accessDenied]);

  // Load organization members when organization is selected
  useEffect(() => {
    if (selectedOrgId && activeTab === 'org-members' && mounted && session && !accessDenied) {
      loadOrganizationMembers(selectedOrgId);
    }
  }, [selectedOrgId, activeTab, mounted, session, accessDenied]);

  // Show loading while mounting or session is loading
  if (!mounted || !session) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Loading...</span>
        </div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="container mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <h1 className="text-2xl font-bold text-red-800 mb-2">Access Denied</h1>
          <p className="text-red-600 mb-4">
            You don't have permission to access the admin dashboard.
          </p>
          <p className="text-sm text-red-500">
            Contact your administrator if you believe this is an error.
          </p>
          <div className="mt-4">
            <a 
              href="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
            >
              Go to Dashboard
            </a>
          </div>
        </div>
      </div>
    );
  }

  // API helper function
  const apiCall = async (endpoint: string, options?: RequestInit) => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001';
    const url = `${baseUrl}/api${endpoint}`;
    
    console.log('API Call:', url); // Debug log
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', response.status, errorText);
      throw new Error(`API call failed: ${response.status} - ${errorText}`);
    }
    
    return response.json();
  };

  // Load data functions
  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await apiCall('/admin/stats');
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await apiCall('/admin/users');
      setUsers(data.users);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrganizations = async () => {
    try {
      setLoading(true);
      const data = await apiCall('/admin/organizations');
      setOrganizations(data.organizations);
    } catch (error) {
      console.error('Error loading organizations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrganizationMembers = async (orgId: string) => {
    try {
      setLoading(true);
      const data = await apiCall(`/admin/organizations/${orgId}/members`);
      setMembers(data.members);
    } catch (error) {
      console.error('Error loading organization members:', error);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  // Create functions
  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('/admin/users', {
        method: 'POST',
        body: JSON.stringify(newUserForm)
      });
      setNewUserForm({ name: '', email: '', emailVerified: false });
      loadUsers();
      alert('User created successfully!');
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Failed to create user');
    }
  };

  const createOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('/admin/organizations', {
        method: 'POST',
        body: JSON.stringify(newOrgForm)
      });
      setNewOrgForm({ name: '', slug: '' });
      loadOrganizations();
      alert('Organization created successfully!');
    } catch (error) {
      console.error('Error creating organization:', error);
      alert('Failed to create organization');
    }
  };

  const updateOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall(`/admin/organizations/${editOrgForm.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editOrgForm.name,
          logo: editOrgForm.logo
        })
      });
      setEditingOrgId('');
      setEditOrgForm({ id: '', name: '', logo: '' });
      loadOrganizations();
      alert('Organization updated successfully!');
    } catch (error) {
      console.error('Error updating organization:', error);
      alert('Failed to update organization');
    }
  };

  const startEditOrganization = (org: Organization) => {
    setEditingOrgId(org.id);
    setEditOrgForm({
      id: org.id,
      name: org.name,
      logo: org.logo || ''
    });
  };

  const cancelEditOrganization = () => {
    setEditingOrgId('');
    setEditOrgForm({ id: '', name: '', logo: '' });
  };

  const addUserToOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall(`/admin/organizations/${addMemberForm.organizationId}/members`, {
        method: 'POST',
        body: JSON.stringify({
          userId: addMemberForm.userId,
          organizationId: addMemberForm.organizationId,
          role: addMemberForm.role
        })
      });
      setAddMemberForm({ userId: '', organizationId: '', role: 'member' });
      alert('User added to organization successfully!');
      // Reload data if we're on the members tab
      if (activeTab === 'members') {
        loadOrganizations();
        loadUsers();
      }
    } catch (error) {
      console.error('Error adding user to organization:', error);
      alert('Failed to add user to organization');
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage users, organizations, and system settings</p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <nav className="flex space-x-8">
          {[
            { key: 'stats', label: 'Statistics' },
            { key: 'users', label: 'Users' },
            { key: 'organizations', label: 'Organizations' },
            { key: 'members', label: 'Members' },
            { key: 'org-members', label: 'Members by Org' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Statistics Tab */}
      {activeTab === 'stats' && stats && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800">Total Users</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.total_users}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800">Organizations</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats.total_organizations}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800">Total Members</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">{stats.total_members}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800">Pending Invitations</h3>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pending_invitations}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800">Recent Signups</h3>
            <p className="text-3xl font-bold text-indigo-600 mt-2">{stats.recent_signups}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800">Active Sessions</h3>
            <p className="text-3xl font-bold text-red-600 mt-2">{stats.active_sessions}</p>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && !loading && (
        <div className="space-y-6">
          {/* Create User Form */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Create New User</h3>
            <form onSubmit={createUser} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                value={newUserForm.name}
                onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                className="border border-gray-300 rounded-md px-3 py-2"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                className="border border-gray-300 rounded-md px-3 py-2"
                required
              />
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={newUserForm.emailVerified}
                  onChange={(e) => setNewUserForm({ ...newUserForm, emailVerified: e.target.checked })}
                  className="mr-2"
                />
                Email Verified
              </label>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
              >
                Create User
              </button>
            </form>
          </div>

          {/* Users List */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Verified
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {user.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        user.emailVerified 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.emailVerified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.role || 'Member'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Organizations Tab */}
      {activeTab === 'organizations' && !loading && (
        <div className="space-y-6">
          {/* Create Organization Form */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Create New Organization</h3>
            <form onSubmit={createOrganization} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Organization Name"
                value={newOrgForm.name}
                onChange={(e) => setNewOrgForm({ ...newOrgForm, name: e.target.value })}
                className="border border-gray-300 rounded-md px-3 py-2"
                required
              />
              <input
                type="text"
                placeholder="Slug (e.g. my-company)"
                value={newOrgForm.slug}
                onChange={(e) => setNewOrgForm({ ...newOrgForm, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                className="border border-gray-300 rounded-md px-3 py-2"
                required
              />
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md"
              >
                Create Organization
              </button>
            </form>
          </div>

          {/* Organizations List */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Slug
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Logo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Members
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {organizations.map((org) => (
                  <tr key={org.id}>
                    {editingOrgId === org.id ? (
                      // Edit mode
                      <td colSpan={6} className="px-6 py-4">
                        <form onSubmit={updateOrganization} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Organization Name
                              </label>
                              <input
                                type="text"
                                value={editOrgForm.name}
                                onChange={(e) => setEditOrgForm({ ...editOrgForm, name: e.target.value })}
                                className="w-full border border-gray-300 rounded-md px-3 py-2"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Logo URL (optional)
                              </label>
                              <input
                                type="url"
                                value={editOrgForm.logo}
                                onChange={(e) => setEditOrgForm({ ...editOrgForm, logo: e.target.value })}
                                className="w-full border border-gray-300 rounded-md px-3 py-2"
                                placeholder="https://example.com/logo.png"
                              />
                            </div>
                          </div>
                          <div className="flex justify-end space-x-2">
                            <button
                              type="button"
                              onClick={cancelEditOrganization}
                              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                            >
                              Save Changes
                            </button>
                          </div>
                        </form>
                      </td>
                    ) : (
                      // View mode
                      <>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {org.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {org.slug}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {org.logo ? (
                            <img src={org.logo} alt="Logo" className="h-8 w-8 rounded object-cover" />
                          ) : (
                            <span className="text-gray-400">No logo</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {org.member_count} members
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(org.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => startEditOrganization(org)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Members Tab */}
      {activeTab === 'members' && !loading && (
        <div className="space-y-6">
          {/* Add User to Organization Form */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Add User to Organization</h3>
            <form onSubmit={addUserToOrganization} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select
                value={addMemberForm.userId}
                onChange={(e) => setAddMemberForm({ ...addMemberForm, userId: e.target.value })}
                className="border border-gray-300 rounded-md px-3 py-2"
                required
              >
                <option value="">Select User</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
              <select
                value={addMemberForm.organizationId}
                onChange={(e) => setAddMemberForm({ ...addMemberForm, organizationId: e.target.value })}
                className="border border-gray-300 rounded-md px-3 py-2"
                required
              >
                <option value="">Select Organization</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
              <select
                value={addMemberForm.role}
                onChange={(e) => setAddMemberForm({ ...addMemberForm, role: e.target.value })}
                className="border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md"
              >
                Add User to Org
              </button>
            </form>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-blue-800 font-medium mb-2">Member Management</h4>
            <p className="text-blue-700 text-sm">
              Use the form above to assign users to organizations. Make sure both users and organizations 
              are created first using their respective tabs above.
            </p>
          </div>
        </div>
      )}

      {/* Members by Organization Tab */}
      {activeTab === 'org-members' && !loading && (
        <div className="space-y-6">
          {/* Organization Filter */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Select Organization to View Members</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization
                </label>
                <select
                  value={selectedOrgId}
                  onChange={(e) => setSelectedOrgId(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value="">Select an organization...</option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.member_count} members)
                    </option>
                  ))}
                </select>
              </div>
              {selectedOrgId && (
                <div className="text-sm text-gray-600">
                  {(() => {
                    const selectedOrg = organizations.find(org => org.id === selectedOrgId);
                    return selectedOrg ? (
                      <div>
                        <p><strong>Slug:</strong> {selectedOrg.slug}</p>
                        <p><strong>Created:</strong> {new Date(selectedOrg.createdAt).toLocaleDateString()}</p>
                      </div>
                    ) : null;
                  })()}
                </div>
              )}
            </div>
          </div>

          {/* Members List */}
          {selectedOrgId && members.length > 0 && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">
                  Members in {organizations.find(org => org.id === selectedOrgId)?.name}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {members.length} member{members.length !== 1 ? 's' : ''} found
                </p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role in Org
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email Verified
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Joined
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {members.map((member) => (
                      <tr key={member.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {member.user?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {member.user?.email || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            member.role === 'admin' 
                              ? 'bg-purple-100 text-purple-800' 
                              : member.role === 'viewer'
                              ? 'bg-gray-100 text-gray-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {member.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            member.user?.emailVerified 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {member.user?.emailVerified ? 'Verified' : 'Unverified'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(member.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Empty States */}
          {selectedOrgId && members.length === 0 && (
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-gray-500">
                <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No members found</h3>
                <p className="text-gray-600">
                  This organization doesn't have any members yet.
                </p>
              </div>
            </div>
          )}

          {!selectedOrgId && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
              <h3 className="text-blue-800 font-medium mb-2">Select an Organization</h3>
              <p className="text-blue-700">
                Choose an organization from the dropdown above to view its members and their details.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}