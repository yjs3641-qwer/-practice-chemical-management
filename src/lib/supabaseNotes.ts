import { getSupabaseClient } from './supabase';

export interface ReagentNote {
  id?: string;
  user_id: string;
  reagent_id: string;
  note_text: string;
  updated_at?: string;
}

const LOCAL_NOTES_KEY = 'lab_reagent_user_notes_v1';

export async function fetchUserNotes(userId: string): Promise<Record<string, string>> {
  const client = getSupabaseClient();
  if (!client || !userId) {
    // Fallback to localStorage
    try {
      const saved = localStorage.getItem(`${LOCAL_NOTES_KEY}_${userId}`);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load notes from localStorage', e);
    }
    return {};
  }

  try {
    const { data, error } = await client
      .from('reagent_notes')
      .select('reagent_id, note_text')
      .eq('user_id', userId);

    if (error) throw error;

    const notesMap: Record<string, string> = {};
    if (data) {
      data.forEach((item: any) => {
        notesMap[item.reagent_id] = item.note_text || '';
      });
    }
    return notesMap;
  } catch (err) {
    console.error('Failed to fetch notes from Supabase:', err);
    // Fallback to localStorage
    try {
      const saved = localStorage.getItem(`${LOCAL_NOTES_KEY}_${userId}`);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {}
    return {};
  }
}

export async function saveUserNote(userId: string, reagentId: string, noteText: string): Promise<boolean> {
  const client = getSupabaseClient();
  
  // Always update localStorage cache
  try {
    const saved = localStorage.getItem(`${LOCAL_NOTES_KEY}_${userId}`) || '{}';
    const notesMap = JSON.parse(saved);
    notesMap[reagentId] = noteText;
    localStorage.setItem(`${LOCAL_NOTES_KEY}_${userId}`, JSON.stringify(notesMap));
  } catch (e) {
    console.error('Failed to save note to localStorage', e);
  }

  if (!client || !userId) {
    return true; // Saved locally
  }

  try {
    // Upsert into Supabase (requires unique constraint on user_id, reagent_id)
    const { error } = await client
      .from('reagent_notes')
      .upsert(
        {
          user_id: userId,
          reagent_id: reagentId,
          note_text: noteText,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,reagent_id' }
      );

    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Failed to save note to Supabase:', err);
    return false;
  }
}
