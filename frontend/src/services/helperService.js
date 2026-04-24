import { supabase } from '../lib/supabase'

export const helperService = {
  async getAll() {
    const { data, error } = await supabase
      .from('helpers')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async create(helper) {
    const { error } = await supabase
      .from('helpers')
      .insert([helper])
    if (error) throw error
  },

  async toggleStatus(id, currentStatus) {
    const { error } = await supabase
      .from('helpers')
      .update({ is_active: !currentStatus })
      .eq('id', id)
    if (error) throw error
  }
}