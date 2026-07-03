import { createContext, useContext, useEffect, useState } from 'react';
import { RECOMMENDED_FAN_IDS, getProfileById } from '../data/fanProfiles';
import { migrateFanIds } from '../data/fanTraits';
import { planReplies } from '../utils/replyEngine';

const STORAGE_KEY = 'qingxin-v4';

const defaultProfile = {
  nickname: '小树',
  handle: 'xiaoshu',
  bio: '普通小孩，爱碎碎念，随便发发',
  avatarEmoji: '🌊',
};

const defaultState = {
  loggedIn: false,
  onboardingDone: false,
  myFanIds: [],
  posts: [],
  profile: defaultProfile,
  darkMode: false,
  crisisLog: [],  // { id, postId, timestamp, riskLevel, signalTypes, excerpt, actions }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // 尝试从旧版迁移
      const legacy = localStorage.getItem('qingxin-prototype-v3') || localStorage.getItem('qingxin-prototype-v2');
      if (legacy) {
        const parsed = JSON.parse(legacy);
        const migratedFanIds = parsed.myFanIds ? migrateFanIds(parsed.myFanIds) : [];
        const migratedPosts = (parsed.posts || []).map((p) => ({
          ...p,
          audienceFanIds: p.audienceFanIds ? migrateFanIds(p.audienceFanIds) : [],
          replies: (p.replies || []).map((r) => ({
            ...r,
            fanId: migrateFanIds([r.fanId])[0] || r.fanId,
          })),
        }));
        const state = {
          ...defaultState,
          loggedIn: true,
          onboardingDone: true,
          myFanIds: migratedFanIds.length > 0 ? migratedFanIds : [...RECOMMENDED_FAN_IDS],
          posts: migratedPosts,
          profile: { ...defaultProfile, ...parsed.profile },
        };
        saveState(state);
        return state;
      }
      return null;
    }
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed, profile: { ...defaultProfile, ...parsed.profile } };
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadState() || defaultState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const demoLogin = () => setState((s) => ({ ...s, loggedIn: true }));

  const completeOnboarding = (fanIds) =>
    setState((s) => ({
      ...s,
      onboardingDone: true,
      myFanIds: fanIds,
    }));

  const skipOnboardingRecommended = () => completeOnboarding([...RECOMMENDED_FAN_IDS]);

  const setMyFans = (fanIds) => setState((s) => ({ ...s, myFanIds: fanIds }));

  const updateProfile = (profile) =>
    setState((s) => ({ ...s, profile: { ...s.profile, ...profile } }));

  const addPost = ({ content, mood, audienceFanIds }) => {
    const replySchedule = planReplies(audienceFanIds, content);
    const expectedReplyCount = replySchedule.filter((s) => s.willReply).length;
    const post = {
      id: `post-${Date.now()}`,
      content,
      mood: mood || null,
      audienceFanIds,
      replies: [],
      replySchedule,
      expectedReplyCount,
      replyStatus: expectedReplyCount > 0 ? 'pending' : 'done',
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({ ...s, posts: [post, ...s.posts] }));
    return post.id;
  };

  const appendReply = (postId, reply) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) => {
        if (p.id !== postId) return p;
        const replies = [...p.replies, reply];
        return {
          ...p,
          replies,
          replyStatus: replies.length >= p.expectedReplyCount ? 'done' : 'streaming',
        };
      }),
    }));
  };

  const finishReplyStream = (postId) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId ? { ...p, replyStatus: 'done' } : p
      ),
    }));
  };

  const toggleReplyLike = (postId, replyId) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id !== postId
          ? p
          : {
              ...p,
              replies: p.replies.map((r) =>
                r.id === replyId ? { ...r, liked: !r.liked } : r
              ),
            }
      ),
    }));
  };

  const deletePost = (postId) => {
    setState((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== postId) }));
  };

  // ── v4 新方法 ──

  const toggleDarkMode = () =>
    setState((s) => ({ ...s, darkMode: !s.darkMode }));

  const addCrisisLog = (entry) =>
    setState((s) => ({
      ...s,
      crisisLog: [{ ...entry, id: `crisis-${Date.now()}`, timestamp: new Date().toISOString() }, ...s.crisisLog].slice(0, 50),
    }));

  const updatePostCrisis = (postId, crisisData) =>
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) => (p.id === postId ? { ...p, ...crisisData, crisisChecked: true } : p)),
    }));

  // 用户回复 AI 的评论（多轮对话）
  const addUserReplyToFan = (postId, parentReplyId, userText) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          replies: p.replies.map((r) => {
            if (r.id !== parentReplyId) return r;
            return {
              ...r,
              threadReplies: [...(r.threadReplies || []), { id: `tr-${Date.now()}`, userText, aiResponse: null, createdAt: new Date().toISOString() }],
            };
          }),
        };
      }),
    }));
  };

  // AI 在 thread 中回复用户
  const addAiThreadReply = (postId, parentReplyId, threadReplyId, aiText) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          replies: p.replies.map((r) => {
            if (r.id !== parentReplyId) return r;
            return {
              ...r,
              threadReplies: (r.threadReplies || []).map((tr) =>
                tr.id === threadReplyId ? { ...tr, aiResponse: { text: aiText, arrivedAt: new Date().toISOString() } } : tr
              ),
            };
          }),
        };
      }),
    }));
  };

  // 反馈（👍/👎）
  const setReplyFeedback = (postId, replyId, feedback) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          replies: p.replies.map((r) =>
            r.id === replyId ? { ...r, feedback } : r
          ),
        };
      }),
    }));
  };

  // 重新生成回复
  const regenerateReply = (postId, replyId) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          replies: p.replies.map((r) =>
            r.id === replyId ? { ...r, regeneratedCount: (r.regeneratedCount || 0) + 1, text: '🔄 重新生成中...' } : r
          ),
          replyStatus: 'streaming', // 重新触发
        };
      }),
    }));
  };

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        demoLogin,
        completeOnboarding,
        skipOnboardingRecommended,
        setMyFans,
        updateProfile,
        addPost,
        appendReply,
        finishReplyStream,
        toggleReplyLike,
        deletePost,
        toggleDarkMode,
        addCrisisLog,
        updatePostCrisis,
        addUserReplyToFan,
        addAiThreadReply,
        setReplyFeedback,
        regenerateReply,
        resetDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
