import { supabase } from '../lib/supabase'

export const vehicleService = {
  async getAll() {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async create(vehicle) {
    const { error } = await supabase
      .from('vehicles')
      .insert([vehicle])
    if (error) throw error
  },

  async toggleStatus(id, currentStatus) {
    const { error } = await supabase
      .from('vehicles')
      .update({ is_active: !currentStatus })
      .eq('id', id)
    if (error) throw error
  }
}