import { supabase } from '../lib/supabase'

export const entryUserService = {
  async getAll() {
    const { data, error } = await supabase
      .from('entry_users')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async create(user) {
    const { error } = await supabase
      .from('entry_users')
      .insert([user])
    if (error) throw error
  },

  async toggleStatus(id, currentStatus) {
    const { error } = await supabase
      .from('entry_users')
      .update({ is_active: !currentStatus })
      .eq('id', id)
    if (error) throw error
  }
}