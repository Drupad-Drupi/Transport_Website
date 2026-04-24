import { supabase } from '../lib/supabase'

export const driverService = {
  async getAll() {
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async create(driver) {
    const { error } = await supabase
      .from('drivers')
      .insert([driver])
    if (error) throw error
  },

  async toggleStatus(id, currentStatus) {
    const { error } = await supabase
      .from('drivers')
      .update({ is_active: !currentStatus })
      .eq('id', id)
    if (error) throw error
  }
}