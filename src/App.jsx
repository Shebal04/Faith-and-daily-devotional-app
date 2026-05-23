import React, { useState, useEffect } from 'react';
import AppShell from './components/AppShell';
import HomeTab from './components/HomeTab';
import ChatTab from './components/ChatTab';
import JournalTab from './components/JournalTab';
import CommunityTab from './components/CommunityTab';
import ProfileTab from './components/ProfileTab';

// Supabase backend connectors
import { supabase, isSupabaseConfigured, getUserSessionId } from './supabase';
import useStreak from './hooks/useStreak';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const userId = getUserSessionId();

  // Load Streaks, progress, and milestones using our dynamic hook!
  // We feed it the current count of personal prayers to evaluate rewards.
  const [personalPrayers, setPersonalPrayers] = useState([]);
  const { 
    streakCount, 
    readingProgress, 
    unlockedMilestones, 
    setReadingProgress 
  } = useStreak(personalPrayers.length);

  // Core application states
  const [bookmarks, setBookmarks] = useState([]);
  const [communityRequests, setCommunityRequests] = useState([]);
  const [savedReflectionText, setSavedReflectionText] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const dailyVerse = {
    id: 'v-101',
    text: "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
    reference: "Jeremiah 29:11"
  };

  // ==========================================================
  // FETCH INITIAL DATA ON MOUNT (SUPABASE / FALLBACK)
  // ==========================================================
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);

      if (isSupabaseConfigured) {
        try {
          // 1. Fetch user bookmarks
          const { data: bms, error: bmErr } = await supabase
            .from('bookmarks')
            .select('*')
            .eq('user_id', userId);
          if (bmErr) throw bmErr;
          setBookmarks(bms || []);

          // 2. Fetch user personal prayers
          const { data: prs, error: prErr } = await supabase
            .from('prayers')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
          if (prErr) throw prErr;
          
          // Fallback initial seeds if database is empty for the user session
          if (!prs || prs.length === 0) {
            const seedPersonal = [
              { id: 'p-1', text: "Lord, I pray for clarity in my career path. Grant me peace and make my steps firm as I seek Your path.", mood: "Seeking", emoji: "🔍", time: "May 19, 10:15 AM", answered: false, isPrivate: true },
              { id: 'p-2', text: "Thank you Father for healing my brother's knee after his sports injury. The doctors say his recovery is far ahead of schedule!", mood: "Grateful", emoji: "🙏", time: "May 18, 08:30 PM", answered: true, isPrivate: true }
            ];
            setPersonalPrayers(seedPersonal);
          } else {
            setPersonalPrayers(prs.map(p => ({
              id: p.id,
              text: p.text,
              mood: p.mood,
              emoji: p.emoji,
              answered: p.answered,
              isPrivate: p.is_private,
              time: new Date(p.created_at).toLocaleDateString()
            })));
          }

          // 3. Fetch community requests AND their comments
          const { data: comms, error: commsErr } = await supabase
            .from('prayers')
            .select('*, comments(*), prayers_prayed(*)')
            .order('created_at', { ascending: false });
          if (commsErr) throw commsErr;

          if (comms) {
            const formattedComms = comms.map(req => {
              const hasPrayed = req.prayers_prayed ? req.prayers_prayed.some(p => p.user_id === userId) : false;
              return {
                id: req.id,
                author: req.author_name,
                avatarInitials: req.avatar_initials,
                text: req.text,
                topic: req.mood === 'Seeking' ? 'Faith' : req.mood === 'Joyful' ? 'Praise' : req.mood,
                timeAgo: getRelativeTime(req.created_at),
                prayCount: req.pray_count,
                hasPrayed: hasPrayed,
                comments: (req.comments || []).map(c => ({
                  id: c.id,
                  author: c.author_name,
                  text: c.text,
                  timeAgo: getRelativeTime(c.created_at)
                }))
              };
            });
            setCommunityRequests(formattedComms);
          }

        } catch (err) {
          console.error("Supabase load error: falling back to mock states:", err);
          loadMockSeeds();
        }
      } else {
        loadMockSeeds();
      }

      setIsLoading(false);
    }

    loadData();
  }, [userId]);

  const loadMockSeeds = () => {
    // Bookmarks fallback
    setBookmarks([
      { id: 'bm-1', text: "Peace I leave with you; my peace I give you. I do not give to you as the world gives. Do not let your hearts be troubled and do not be afraid.", reference: "John 14:27" }
    ]);

    // Personal prayers fallback
    setPersonalPrayers([
      { id: 'p-1', text: "Lord, I pray for clarity in my career path. Grant me peace and make my steps firm as I seek Your path.", mood: "Seeking", emoji: "🔍", time: "May 19, 10:15 AM", answered: false, isPrivate: true },
      { id: 'p-2', text: "Thank you Father for healing my brother's knee after his sports injury. The doctors say his recovery is far ahead of schedule!", mood: "Grateful", emoji: "🙏", time: "May 18, 08:30 PM", answered: true, isPrivate: true }
    ]);

    // Community wall fallback
    setCommunityRequests([
      { 
        id: 'c-1', author: 'Sarah K.', avatarInitials: 'SK', text: 'Please pray for my mother who is undergoing heart surgery tomorrow morning. We are placing our faith in the hands of the Great Physician.', topic: 'Healing', timeAgo: '2 hrs ago', prayCount: 42, hasPrayed: false, 
        comments: [{ id: 'comm-1', author: 'Pastor Tom', text: 'We are standing in agreement with you for a successful surgery, Sarah! God is with her.', timeAgo: '1 hr ago' }] 
      },
      { id: 'c-2', author: 'Brother David', avatarInitials: 'BD', text: 'Lifting up all students going through final examinations this week. Praying for peace of mind, sharp memories, and quiet confidence.', topic: 'Wisdom', timeAgo: '4 hrs ago', prayCount: 19, hasPrayed: true, comments: [] },
      { id: 'c-3', author: 'Anonymous', avatarInitials: 'AN', text: 'I am struggling with deep feelings of exhaustion and stress. I ask for prayers of refreshment, peace, and spiritual strength.', topic: 'Peace', timeAgo: '6 hrs ago', prayCount: 56, hasPrayed: false, comments: [] }
    ]);
  };

  const getRelativeTime = (dateStr) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // ==========================================================
  // ACTIONS / MUTATORS (SUPABASE & MOCK FALLBACK SYNC)
  // ==========================================================

  // Toggle Daily Verse Bookmark
  const handleToggleBookmark = async () => {
    const exists = bookmarks.find(b => b.reference === dailyVerse.reference);
    
    if (exists) {
      // Remove
      setBookmarks(prev => prev.filter(b => b.reference !== dailyVerse.reference));
      if (isSupabaseConfigured) {
        try {
          await supabase.from('bookmarks').delete().eq('id', exists.id);
        } catch (err) {
          console.error(err);
        }
      }
    } else {
      // Add
      const newBm = {
        id: `bm-${Date.now()}`,
        user_id: userId,
        text: dailyVerse.text,
        reference: dailyVerse.reference
      };
      setBookmarks(prev => [...prev, newBm]);
      
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.from('bookmarks').insert([{
            user_id: userId,
            text: dailyVerse.text,
            reference: dailyVerse.reference
          }]).select().single();
          
          if (data) {
            setBookmarks(prev => prev.map(b => b.id === newBm.id ? data : b));
          }
        } catch (err) {
          console.error(err);
        }
      }
    }
  };

  // Delete Bookmark by ID
  const handleRemoveBookmark = async (id) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
    if (isSupabaseConfigured) {
      try {
        await supabase.from('bookmarks').delete().eq('id', id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Save personal prayer journal entry
  const handleAddPrayer = async (newPrayer) => {
    const newId = `p-${Date.now()}`;
    const timestamp = new Date().toISOString();
    
    const localPrayer = {
      id: newId,
      text: newPrayer.text,
      mood: newPrayer.mood,
      emoji: newPrayer.emoji,
      time: 'Just now',
      answered: false,
      isPrivate: newPrayer.isPrivate
    };

    setPersonalPrayers(prev => [localPrayer, ...prev]);

    let databaseId = newId;

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.from('prayers').insert([{
          user_id: userId,
          author_name: newPrayer.isPrivate ? 'Anonymous' : 'John Doe',
          avatar_initials: newPrayer.isPrivate ? 'AN' : 'JD',
          text: newPrayer.text,
          mood: newPrayer.mood,
          emoji: newPrayer.emoji,
          is_private: newPrayer.isPrivate,
          answered: false,
          pray_count: 0
        }]).select().single();

        if (error) throw error;
        if (data) {
          databaseId = data.id;
          setPersonalPrayers(prev => prev.map(p => p.id === newId ? {
            ...p,
            id: data.id,
            time: new Date(data.created_at).toLocaleDateString()
          } : p));
        }
      } catch (err) {
        console.error("Error inserting prayer into Supabase:", err);
      }
    }

    // If marked public (shared), append to community feed
    if (!newPrayer.isPrivate) {
      const communityObj = {
        id: `c-${databaseId}`,
        author: 'John Doe',
        avatarInitials: 'JD',
        text: newPrayer.text,
        topic: newPrayer.mood === 'Seeking' ? 'Faith' : newPrayer.mood === 'Joyful' ? 'Praise' : newPrayer.mood,
        timeAgo: 'Just now',
        prayCount: 0,
        hasPrayed: false,
        comments: []
      };
      setCommunityRequests(prev => [communityObj, ...prev]);
    }
  };

  // Toggle Answered Prayer state
  const handleToggleAnswered = async (prayerId) => {
    const prayer = personalPrayers.find(p => p.id === prayerId);
    if (!prayer) return;

    const nextState = !prayer.answered;

    setPersonalPrayers(prev => prev.map(p => 
      p.id === prayerId ? { ...p, answered: nextState } : p
    ));

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('prayers')
          .update({ answered: nextState })
          .eq('id', prayerId);
      } catch (err) {
        console.error("Error updating answered state:", err);
      }
    }
  };

  // Intercession Pray Click count increments (particles are triggered on client)
  const handlePrayForRequest = async (requestId) => {
    const req = communityRequests.find(c => c.id === requestId);
    if (!req) return;

    const nextState = !req.hasPrayed;
    const countOffset = nextState ? 1 : -1;

    setCommunityRequests(prev => prev.map(item => 
      item.id === requestId 
        ? { ...item, prayCount: item.prayCount + countOffset, hasPrayed: nextState } 
        : item
    ));

    if (isSupabaseConfigured) {
      try {
        if (nextState) {
          // Increment
          await supabase.from('prayers_prayed').insert([{ prayer_id: requestId, user_id: userId }]);
          await supabase.rpc('increment_prayer_count', { prayer_id_param: requestId }); // calls custom RPC
        } else {
          // Decrement
          await supabase.from('prayers_prayed').delete().eq('prayer_id', requestId).eq('user_id', userId);
          await supabase.rpc('decrement_prayer_count', { prayer_id_param: requestId });
        }
      } catch (err) {
        // Fallback: normal update if RPC functions are not created
        try {
          await supabase
            .from('prayers')
            .update({ pray_count: req.prayCount + countOffset })
            .eq('id', requestId);
        } catch (subErr) {
          console.error("Error updating pray count:", subErr);
        }
      }
    }
  };

  // Save Wall encouragement comment replies
  const handleAddEncouragement = async (requestId, commentText) => {
    const newComment = {
      id: `comm-${Date.now()}`,
      author: 'John Doe',
      text: commentText,
      timeAgo: 'Just now'
    };

    setCommunityRequests(prev => prev.map(req => 
      req.id === requestId ? { ...req, comments: [...req.comments, newComment] } : req
    ));

    if (isSupabaseConfigured) {
      try {
        const { data } = await supabase.from('comments').insert([{
          prayer_id: requestId,
          author_name: 'John Doe',
          text: commentText
        }]).select().single();

        if (data) {
          setCommunityRequests(prev => prev.map(req => {
            if (req.id === requestId) {
              return {
                ...req,
                comments: req.comments.map(c => c.id === newComment.id ? {
                  id: data.id,
                  author: data.author_name,
                  text: data.text,
                  timeAgo: 'Just now'
                } : c)
              };
            }
            return req;
          }));
        }
      } catch (err) {
        console.error("Error inserting comment in Supabase:", err);
      }
    }
  };

  // Render current tab view
  const renderTabContent = () => {
    if (isLoading) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '10px', color: 'var(--text-secondary)' }}>
          <div className="typing-dots" style={{ justifyContent: 'center' }}>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Connecting to FaithGuide Cloud...</span>
        </div>
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <HomeTab 
            dailyVerse={dailyVerse}
            isBookmarked={!!bookmarks.find(b => b.reference === dailyVerse.reference)}
            onToggleBookmark={handleToggleBookmark}
            onSaveReflection={setSavedReflectionText}
            savedReflectionText={savedReflectionText}
            setActiveTab={setActiveTab}
          />
        );
      case 'chat':
        return <ChatTab />;
      case 'journal':
        return (
          <JournalTab 
            personalPrayers={personalPrayers}
            onAddPrayer={handleAddPrayer}
            onToggleAnswered={handleToggleAnswered}
          />
        );
      case 'community':
        return (
          <CommunityTab 
            communityRequests={communityRequests}
            onPrayForRequest={handlePrayForRequest}
            onAddEncouragement={handleAddEncouragement}
          />
        );
      case 'profile':
        return (
          <ProfileTab 
            bookmarks={bookmarks}
            onRemoveBookmark={handleRemoveBookmark}
            streakCount={streakCount}
            readingProgress={readingProgress}
            setReadingProgress={setReadingProgress}
            unlockedMilestones={unlockedMilestones}
            personalPrayers={personalPrayers}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AppShell 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      streakCount={streakCount}
      isDarkMode={isDarkMode}
      toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
    >
      {renderTabContent()}
    </AppShell>
  );
}
