import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Shield, Users, Server, MessageSquare, Sparkles, AlertTriangle, Check, X, Edit2 } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'reports' | 'rules'>('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [anRes, userRes, repRes, ruleRes]: any = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/admin/reports'),
        api.get('/admin/reward-rules'),
      ]);

      setAnalytics(anRes.data);
      setUsers(userRes.data?.users || []);
      setReports(repRes.data || []);
      setRules(ruleRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSuspend = async (userId: string) => {
    try {
      await api.post(`/admin/users/${userId}/suspend`, { reason: 'Admin moderation action' });
      await loadData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleResolveReport = async (reportId: string, resolution: 'RESOLVED' | 'DISMISSED') => {
    try {
      await api.post(`/admin/reports/${reportId}/resolve`, { resolution });
      await loadData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleUpdateRule = async () => {
    if (!editingRule) return;
    try {
      await api.patch(`/admin/reward-rules/${editingRule.id}`, {
        pointsAmount: editingRule.pointsAmount,
        dailyCap: editingRule.dailyCap,
      });
      setEditingRule(null);
      await loadData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0B0E17] select-none z-10 overflow-y-auto p-6 space-y-6">
      {/* Top Banner */}
      <div className="flex items-center justify-between pb-4 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs tracking-wider uppercase mb-1">
            <Shield className="w-4 h-4" />
            <span>LINKORA Master System Administration</span>
          </div>
          <h1 className="text-2xl font-black text-white">Platform Health & Governance</h1>
        </div>

        {/* Tab switcher */}
        <div className="flex space-x-1 bg-[#111625] p-1 rounded-2xl border border-white/5">
          {(['overview', 'users', 'reports', 'rules'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                activeTab === tab
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && analytics && (
        <div className="space-y-6">
          {/* Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-[#111625] border border-white/5 rounded-2xl p-4">
              <div className="text-xs text-gray-400">Total Users</div>
              <div className="text-2xl font-black text-white mt-1 flex items-center space-x-2">
                <Users className="w-5 h-5 text-purple-400" />
                <span>{analytics.totalUsers}</span>
              </div>
            </div>

            <div className="bg-[#111625] border border-white/5 rounded-2xl p-4">
              <div className="text-xs text-gray-400">Total Servers</div>
              <div className="text-2xl font-black text-white mt-1 flex items-center space-x-2">
                <Server className="w-5 h-5 text-indigo-400" />
                <span>{analytics.totalServers}</span>
              </div>
            </div>

            <div className="bg-[#111625] border border-white/5 rounded-2xl p-4">
              <div className="text-xs text-gray-400">Total Messages</div>
              <div className="text-2xl font-black text-white mt-1 flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-cyan-400" />
                <span>{analytics.totalMessages}</span>
              </div>
            </div>

            <div className="bg-[#111625] border border-white/5 rounded-2xl p-4">
              <div className="text-xs text-gray-400">Points Awarded</div>
              <div className="text-2xl font-black text-amber-400 mt-1 flex items-center space-x-2">
                <Sparkles className="w-5 h-5 fill-amber-400" />
                <span>{analytics.totalPointsAwarded}</span>
              </div>
            </div>

            <div className="bg-[#111625] border border-white/5 rounded-2xl p-4">
              <div className="text-xs text-gray-400">Pending Reports</div>
              <div className="text-2xl font-black text-rose-400 mt-1 flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5" />
                <span>{analytics.pendingReports}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-[#111625] border border-white/5 rounded-3xl p-6 shadow-xl">
          <h2 className="text-lg font-bold text-white mb-4">User Accounts & Statuses</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-300">
              <thead className="bg-[#151C30] text-gray-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Points</th>
                  <th className="p-3">Level</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="p-3 flex items-center space-x-2.5">
                      <img
                        src={u.profile?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`}
                        alt={u.username}
                        className="w-7 h-7 rounded-full object-cover bg-[#181F38]"
                      />
                      <div>
                        <div className="font-bold text-white">{u.profile?.displayName || u.username}</div>
                        <div className="text-[10px] text-gray-400">@{u.username}</div>
                      </div>
                    </td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3 font-bold text-amber-400">{u.rewardBalance?.totalEarned || 0}</td>
                    <td className="p-3 font-semibold text-purple-300">Lv.{u.rewardBalance?.level || 1}</td>
                    <td className="p-3">
                      {u.isSuspended ? (
                        <span className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full font-bold">
                          Suspended
                        </span>
                      ) : (
                        <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleToggleSuspend(u.id)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition ${
                          u.isSuspended
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-rose-600/30 hover:bg-rose-600 text-rose-300 hover:text-white'
                        }`}
                      >
                        {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="bg-[#111625] border border-white/5 rounded-3xl p-6 shadow-xl">
          <h2 className="text-lg font-bold text-white mb-4">Reward Engine Rules & Anti-Abuse Limits</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rules.map((rule) => (
              <div key={rule.id} className="p-4 rounded-2xl bg-[#151C30] border border-white/5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-400 uppercase">{rule.activityType}</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">Active</span>
                  </div>
                  <h3 className="font-bold text-sm text-white mt-1">{rule.name}</h3>
                  <p className="text-xs text-gray-400 mt-1">{rule.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-gray-400">Points: </span>
                    <span className="font-bold text-amber-400">+{rule.pointsAmount}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Daily Cap: </span>
                    <span className="font-bold text-white">{rule.dailyCap} pts</span>
                  </div>
                  <button
                    onClick={() => setEditingRule(rule)}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"
                    title="Edit Rule"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {editingRule && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#151C30] border border-white/10 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
                <h3 className="text-base font-bold text-white">Edit Rule: {editingRule.name}</h3>

                <div>
                  <label className="text-xs text-gray-300 font-bold block mb-1">Points Amount</label>
                  <input
                    type="number"
                    value={editingRule.pointsAmount}
                    onChange={(e) => setEditingRule({ ...editingRule, pointsAmount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#181F38] border border-white/10 rounded-xl p-2 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-300 font-bold block mb-1">Daily Cap (Points)</label>
                  <input
                    type="number"
                    value={editingRule.dailyCap}
                    onChange={(e) => setEditingRule({ ...editingRule, dailyCap: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#181F38] border border-white/10 rounded-xl p-2 text-sm text-white focus:outline-none"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button onClick={() => setEditingRule(null)} className="px-3 py-1.5 text-xs text-gray-400 hover:text-white">
                    Cancel
                  </button>
                  <button onClick={handleUpdateRule} className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold">
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="bg-[#111625] border border-white/5 rounded-3xl p-6 shadow-xl">
          <h2 className="text-lg font-bold text-white mb-4">User Reports & Moderation</h2>
          {reports.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-xs">No pending moderation reports</div>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div key={rep.id} className="p-4 rounded-2xl bg-[#151C30] border border-white/5 flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-rose-400">{rep.reason}</span>
                      <span className="text-gray-500 text-xs">•</span>
                      <span className="text-xs text-gray-300">Reported User: @{rep.reportedUser.username}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 mt-1">Reporter: @{rep.reporter.username}</div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleResolveReport(rep.id, 'RESOLVED')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition"
                    >
                      Resolve & Action
                    </button>
                    <button
                      onClick={() => handleResolveReport(rep.id, 'DISMISSED')}
                      className="px-3 py-1.5 bg-white/10 hover:bg-white/15 text-gray-300 text-xs font-bold rounded-xl transition"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
