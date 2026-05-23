import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, getUserSessionId } from '../supabase';

export default function useStreak(prayersLoggedCount = 0) {
  const [streakCount, setStreakCount] = useState(7); // starts with 7 default
  const [readingProgress, setReadingProgress] = useState(60); // John study progress starts at 60
  const [unlockedMilestones, setUnlockedMilestones] = useState(['word-explorer']);
  const userId = getUserSessionId();

  // Load and check streak on mount
  useEffect(() => {
    async function loadStreak() {
      const todayStr = new Date().toISOString().split('T')[0];

      if (isSupabaseConfigured) {
        try {
          // Fetch existing streak record
          const { data, error } = await supabase
            .from('user_streaks')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();

          if (error) throw error;

          if (data) {
            // Record exists! Run consecutive day streak checks
            let currentStreak = data.streak_count;
            let currentMilestones = data.unlocked_milestones || [];
            
            const lastActive = data.last_active_date; // 'YYYY-MM-DD'
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastActive === yesterdayStr) {
              // Perfect! Consecutive check-in. Extend the streak
              currentStreak += 1;
              await supabase
                .from('user_streaks')
                .update({ streak_count: currentStreak, last_active_date: todayStr })
                .eq('user_id', userId);
            } else if (lastActive !== todayStr) {
              // Streak broken! Reset to 1 day active
              currentStreak = 1;
              await supabase
                .from('user_streaks')
                .update({ streak_count: currentStreak, last_active_date: todayStr })
                .eq('user_id', userId);
            }

            setStreakCount(currentStreak);
            setReadingProgress(data.reading_progress);
            setUnlockedMilestones(currentMilestones);
          } else {
            // First time user! Create record
            const newStreakData = {
              user_id: userId,
              streak_count: 7, // seed with default 7
              last_active_date: todayStr,
              reading_progress: 60, // seed default 60%
              unlocked_milestones: ['word-explorer']
            };

            const { error: insertError } = await supabase
  .from('user_streaks')
  .upsert([newStreakData], {
    onConflict: 'user_id'
  });

            if (insertError) throw insertError;

            setStreakCount(7);
            setReadingProgress(60);
            setUnlockedMilestones(['word-explorer']);
          }
        } catch (err) {
          console.error("Error loading streaks from Supabase:", err);
          loadLocalFallback(todayStr);
        }
      } else {
        loadLocalFallback(todayStr);
      }
    }

    loadStreak();
  }, [userId]);

  // Handle milestones reward unlock evaluations
  useEffect(() => {
    let updatedMilestones = [...unlockedMilestones];
    let changed = false;

    // Milestone 1: Word Explorer (Already unlocked if progress >= 20%)
    if (readingProgress >= 20 && !updatedMilestones.includes('word-explorer')) {
      updatedMilestones.push('word-explorer');
      changed = true;
    }

    // Milestone 2: Faith Builder (Streak >= 5 days)
    if (streakCount >= 5 && !updatedMilestones.includes('faith-builder')) {
      updatedMilestones.push('faith-builder');
      changed = true;
    }

    // Milestone 3: Prayer Warrior (Prayers logged >= 3)
    if (prayersLoggedCount >= 3 && !updatedMilestones.includes('prayer-warrior')) {
      updatedMilestones.push('prayer-warrior');
      changed = true;
    }

    if (changed) {
      setUnlockedMilestones(updatedMilestones);
      saveMilestones(updatedMilestones);
    }
  }, [readingProgress, streakCount, prayersLoggedCount]);

  // Fallback: LocalStorage tracking
  const loadLocalFallback = (todayStr) => {
    const cachedStreak = localStorage.getItem('faithguide_streak') || '7';
    const cachedProgress = localStorage.getItem('faithguide_progress') || '60';
    const cachedMilestones = JSON.parse(localStorage.getItem('faithguide_milestones') || '["word-explorer"]');
    const cachedLastActive = localStorage.getItem('faithguide_last_active');

    let finalStreak = parseInt(cachedStreak, 10);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (cachedLastActive === yesterdayStr) {
      finalStreak += 1;
      localStorage.setItem('faithguide_streak', finalStreak.toString());
      localStorage.setItem('faithguide_last_active', todayStr);
    } else if (cachedLastActive !== todayStr) {
      finalStreak = 1;
      localStorage.setItem('faithguide_streak', '1');
      localStorage.setItem('faithguide_last_active', todayStr);
    }

    setStreakCount(finalStreak);
    setReadingProgress(parseInt(cachedProgress, 10));
    setUnlockedMilestones(cachedMilestones);
  };

  // Helper: Save Milestones to DB or LocalStorage
  const saveMilestones = async (milestonesList) => {
    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('user_streaks')
          .update({ unlocked_milestones: milestonesList })
          .eq('user_id', userId);
      } catch (err) {
        console.error(err);
      }
    }
    localStorage.setItem('faithguide_milestones', JSON.stringify(milestonesList));
  };

  // Updator for Reading Progress
  const updateReadingProgress = async (newProgress) => {
    const clampedProgress = Math.max(0, Math.min(100, newProgress));
    setReadingProgress(clampedProgress);
    
    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('user_streaks')
          .update({ reading_progress: clampedProgress })
          .eq('user_id', userId);
      } catch (err) {
        console.error("Error updating progress in Supabase:", err);
      }
    }
    localStorage.setItem('faithguide_progress', clampedProgress.toString());
  };

  return {
    streakCount,
    readingProgress,
    unlockedMilestones,
    setReadingProgress: updateReadingProgress
  };
}
