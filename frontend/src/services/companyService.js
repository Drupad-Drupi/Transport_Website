import { supabase } from '../lib/supabase'

export const companyService = {
  // Fetch all companies ordered by name
  async getAll() {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('name', { ascending: true })
    if (error) throw error
    return data || []
  },

  // Add a new company
  async create(name) {
    const { error } = await supabase
      .from('companies')
      .insert([{ name }])
    if (error) throw error
  },

  // Toggle active status
  async toggleStatus(id, currentStatus) {
    const { error } = await supabase
      .from('companies')
      .update({ is_active: !currentStatus })
      .eq('id', id)
    if (error) throw error
  }
}