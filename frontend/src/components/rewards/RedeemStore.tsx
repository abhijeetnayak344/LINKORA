import React, { useEffect, useState } from 'react';
import { useRewardStore } from '../../store/useRewardStore';
import { useAuthStore } from '../../store/useAuthStore';
import { RewardItem, RewardRedemption } from '../../types';
import {
  Gift,
  Sparkles,
  Search,
  ShoppingBag,
  CheckCircle2,
  Copy,
  Check,
  X,
  Ticket,
  Coins,
  Tag,
} from 'lucide-react';

export const RedeemStore: React.FC = () => {
  const { storeItems, redemptions, balance, isLoading, isRedeeming, loadStore, redeemItem } = useRewardStore();
  const { user } = useAuthStore();

  const [tab, setTab] = useState<'ALL' | 'GIRLS' | 'MENS' | 'MY_REWARDS'>('ALL');
  const [search, setSearch] = useState('');
  const [affordableOnly, setAffordableOnly] = useState(false);

  const [selectedItem, setSelectedItem] = useState<RewardItem | null>(null);
  const [shippingNote, setShippingNote] = useState('');
  const [redeemError, setRedeemError] = useState('');
  const [latestSuccess, setLatestSuccess] = useState<RewardRedemption | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    loadStore();
  }, []);

  const currentPts = balance?.currentBalance ?? user?.rewardBalance?.currentBalance ?? 0;
  const totalSpent = balance?.totalSpent ?? user?.rewardBalance?.totalSpent ?? 0;

  const girlsCount = storeItems.filter((i) => i.category === 'GIRLS').length;
  const mensCount = storeItems.filter((i) => i.category === 'MENS').length;

  const filteredItems = storeItems.filter((item) => {
    if (tab === 'GIRLS' && item.category !== 'GIRLS') return false;
    if (tab === 'MENS' && item.category !== 'MENS') return false;
    if (affordableOnly && item.pointsCost > currentPts) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.subCategory.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleConfirmRedeem = async () => {
    if (!selectedItem) return;
    setRedeemError('');
    try {
      const res = await redeemItem(selectedItem.id, shippingNote);
      setLatestSuccess(res.redemption);
      setSelectedItem(null);
      setShippingNote('');
    } catch (err: any) {
      setRedeemError(err.message || 'Redemption failed');
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0B0E17] overflow-y-auto p-6 space-y-6 select-none z-10">
      {/* Store Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pink-900/50 via-purple-900/50 to-indigo-900/50 border border-pink-500/20 p-7 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-pink-300 font-bold text-xs tracking-wider uppercase mb-1">
              <Gift className="w-4 h-4" />
              <span>LINKORA Rewards Boutique</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Redeem Your Points
            </h1>
            <p className="text-sm text-gray-300 mt-1.5 max-w-xl leading-relaxed">
              Spend points earned from chatting, daily streaks, and quests on curated beauty, jewelry, accessories &amp; men&apos;s lifestyle rewards.
            </p>
          </div>

          {/* Points Wallet Card */}
          <div className="bg-[#111625]/90 backdrop-blur-md border border-purple-500/30 rounded-2xl p-4 px-5 min-w-[220px] shadow-xl">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>Your Redeemable Balance</span>
            </div>
            <div className="text-3xl font-black text-white mt-1 flex items-baseline space-x-2">
              <span>{currentPts}</span>
              <span className="text-xs font-extrabold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                PTS
              </span>
            </div>
            <div className="text-[11px] text-gray-400 mt-1.5">
              Total Redeemed: <span className="text-pink-300 font-bold">{totalSpent} PTS</span> • {redemptions.length} items
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Bar + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setTab('ALL')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 border ${
              tab === 'ALL'
                ? 'bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-600/20'
                : 'bg-[#111625] text-gray-300 border-white/5 hover:border-white/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>All Rewards ({storeItems.length})</span>
          </button>

          <button
            onClick={() => setTab('GIRLS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 border ${
              tab === 'GIRLS'
                ? 'bg-gradient-to-r from-pink-600 to-fuchsia-600 text-white border-pink-400 shadow-lg shadow-pink-600/20'
                : 'bg-[#111625] text-pink-300 border-pink-500/20 hover:bg-pink-500/10'
            }`}
          >
            <span>💖 Girls&apos; Collection ({girlsCount})</span>
          </button>

          <button
            onClick={() => setTab('MENS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 border ${
              tab === 'MENS'
                ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white border-cyan-400 shadow-lg shadow-cyan-600/20'
                : 'bg-[#111625] text-cyan-300 border-cyan-500/20 hover:bg-cyan-500/10'
            }`}
          >
            <span>🕶️ Men&apos;s Collection ({mensCount})</span>
          </button>

          <button
            onClick={() => setTab('MY_REWARDS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 border ${
              tab === 'MY_REWARDS'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-600/20'
                : 'bg-[#111625] text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/10'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>My Redeemed ({redemptions.length})</span>
          </button>
        </div>

        {tab !== 'MY_REWARDS' && (
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 bg-[#111625] border border-white/10 rounded-xl px-3 py-2 w-60 focus-within:border-purple-500">
              <Search className="w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search lip gloss, watch, tote..."
                className="flex-1 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
              />
            </div>

            <button
              onClick={() => setAffordableOnly(!affordableOnly)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                affordableOnly
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                  : 'bg-[#111625] border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              Can Afford ({currentPts} PTS)
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      {tab === 'MY_REWARDS' ? (
        <div className="space-y-4">
          {redemptions.length === 0 ? (
            <div className="bg-[#111625] border border-white/5 rounded-3xl p-12 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-gray-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No redeemed items yet</h3>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                Chat with friends, claim your daily streak, and pick something cute or stylish from the store!
              </p>
              <button
                onClick={() => setTab('ALL')}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition"
              >
                Browse Rewards
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {redemptions.map((red) => (
                <div
                  key={red.id}
                  className="bg-[#111625] border border-emerald-500/25 rounded-2xl p-5 flex items-start justify-between gap-4 shadow-lg"
                >
                  <div className="flex items-start space-x-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-[#181F38] border border-white/10 flex items-center justify-center text-2xl flex-shrink-0">
                      {red.item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-white truncate">{red.item.title}</span>
                        <span className="text-[10px] font-bold bg-emerald-500/15 text-emerald-300 px-2 py-0.5 rounded-full">
                          {red.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        Spent <span className="text-amber-400 font-bold">{red.pointsSpent} PTS</span> •{' '}
                        {new Date(red.createdAt).toLocaleString()}
                      </div>
                      {red.shippingNote && (
                        <div className="text-[11px] text-gray-300 mt-1 italic">
                          Note: {red.shippingNote}
                        </div>
                      )}
                      <div className="mt-2.5 flex items-center space-x-2">
                        <code className="px-2.5 py-1 rounded-lg bg-[#0A0D16] border border-purple-500/30 text-xs font-mono font-bold text-purple-300">
                          {red.redemptionCode}
                        </code>
                        <button
                          onClick={() => handleCopyCode(red.redemptionCode)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition"
                          title="Copy voucher code"
                        >
                          {copiedCode === red.redemptionCode ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : isLoading && storeItems.length === 0 ? (
        <div className="text-center py-16 text-sm text-gray-400">Loading reward catalog...</div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[#111625] border border-white/5 rounded-3xl p-10 text-center text-xs text-gray-400">
          No rewards match your filter. Try clearing the search or checking all rewards!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => {
            const canAfford = currentPts >= item.pointsCost;
            const outOfStock = item.stock <= 0;
            const isGirls = item.category === 'GIRLS';

            return (
              <div
                key={item.id}
                className={`group rounded-2xl bg-[#111625] border p-5 flex flex-col justify-between transition duration-200 hover:-translate-y-0.5 shadow-lg ${
                  isGirls
                    ? 'border-pink-500/15 hover:border-pink-500/40'
                    : 'border-cyan-500/15 hover:border-cyan-500/40'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isGirls
                          ? 'bg-pink-500/15 text-pink-300 border border-pink-500/20'
                          : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/20'
                      }`}
                    >
                      {item.subCategory}
                    </span>

                    {item.badge && (
                      <span className="text-[10px] font-bold bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded-full flex items-center space-x-1">
                        <Tag className="w-2.5 h-2.5" />
                        <span>{item.badge}</span>
                      </span>
                    )}
                  </div>

                  {/* Icon Display */}
                  <div
                    className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-4xl shadow-inner border ${
                      isGirls
                        ? 'bg-gradient-to-br from-pink-500/15 to-purple-500/15 border-pink-500/20'
                        : 'bg-gradient-to-br from-cyan-500/15 to-indigo-500/15 border-cyan-500/20'
                    }`}
                  >
                    {item.icon}
                  </div>

                  <h3 className="text-sm font-bold text-white text-center">{item.title}</h3>
                  <p className="text-xs text-gray-400 text-center mt-1.5 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Price & Redeem CTA */}
                <div className="mt-5 pt-4 border-t border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-amber-400 text-sm">{item.pointsCost} PTS</span>
                    <span className="text-[11px] text-gray-500">
                      {outOfStock ? 'Out of stock' : `${item.stock} left`}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setRedeemError('');
                      setSelectedItem(item);
                    }}
                    disabled={!canAfford || outOfStock}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
                      outOfStock
                        ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                        : canAfford
                        ? isGirls
                          ? 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white shadow-md shadow-pink-600/20'
                          : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-md shadow-cyan-600/20'
                        : 'bg-[#151C30] text-gray-400 border border-white/5 cursor-not-allowed'
                    }`}
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>
                      {outOfStock
                        ? 'Sold Out'
                        : canAfford
                        ? 'Redeem Now'
                        : `Need ${item.pointsCost - currentPts} more PTS`}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Redemption Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111625] border border-purple-500/30 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 relative">
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute right-4 top-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-14 h-14 rounded-2xl bg-[#181F38] border border-white/10 flex items-center justify-center text-3xl">
                {selectedItem.icon}
              </div>
              <div>
                <h3 className="text-base font-black text-white">{selectedItem.title}</h3>
                <p className="text-xs text-purple-300 font-semibold">{selectedItem.subCategory}</p>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">{selectedItem.description}</p>

            <div className="bg-[#0A0D16] border border-white/5 rounded-2xl p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Item Cost</span>
                <span className="font-bold text-amber-400">-{selectedItem.pointsCost} PTS</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Balance After Redeem</span>
                <span className="font-bold text-emerald-400">
                  {currentPts - selectedItem.pointsCost} PTS
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">
                Delivery / Gift Note (Optional)
              </label>
              <input
                type="text"
                value={shippingNote}
                onChange={(e) => setShippingNote(e.target.value)}
                placeholder="e.g. Color preference, gift note, or delivery handle..."
                className="w-full bg-[#151C30] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {redeemError && (
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
                {redeemError}
              </div>
            )}

            <div className="flex items-center space-x-2 pt-1">
              <button
                onClick={() => setSelectedItem(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRedeem}
                disabled={isRedeeming}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-bold shadow-lg transition"
              >
                {isRedeeming ? 'Processing...' : 'Confirm & Claim'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Redemption Voucher Success Modal */}
      {latestSuccess && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-[#181F38] to-[#111625] border border-emerald-500/40 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center space-y-4 relative">
            <button
              onClick={() => setLatestSuccess(null)}
              className="absolute right-4 top-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-3xl">
              {latestSuccess.item.icon}
            </div>

            <div className="flex items-center justify-center space-x-1.5 text-emerald-400 text-xs font-extrabold uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>Reward Redeemed!</span>
            </div>

            <h3 className="text-lg font-black text-white">{latestSuccess.item.title}</h3>
            <p className="text-xs text-gray-300">
              Your voucher code has been saved to <strong>My Redeemed</strong> and deducted from your ledger.
            </p>

            <div className="p-3 bg-[#0A0D16] border border-purple-500/30 rounded-2xl flex items-center justify-between">
              <code className="text-sm font-mono font-black text-purple-300">
                {latestSuccess.redemptionCode}
              </code>
              <button
                onClick={() => handleCopyCode(latestSuccess.redemptionCode)}
                className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white text-xs font-bold transition flex items-center space-x-1"
              >
                {copiedCode === latestSuccess.redemptionCode ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <button
              onClick={() => {
                setLatestSuccess(null);
                setTab('MY_REWARDS');
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold shadow-lg"
            >
              View in My Redeemed Rewards
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
