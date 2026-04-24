import { supabase } from '../lib/supabase'

export const accountantService = {
  async getAll() {
    const { data, error } = await supabase
      .from('accountants')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(user) {
    const { error } = await supabase
      .from('accountants')
      .insert([user])

    if (error) throw error
  },

  async toggleStatus(id, currentStatus) {
    const { error } = await supabase
      .from('accountants')
      .update({ is_active: !currentStatus })
      .eq('id', id)

    if (error) throw error
  }
}