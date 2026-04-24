import { supabase } from '../lib/supabase'

export const routeService = {
  async getByCompany(companyId) {
    const { data, error } = await supabase
      .from('routes')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(route) {
    const { error } = await supabase
      .from('routes')
      .insert([route])

    if (error) throw error
  },

  async toggleStatus(id, currentStatus) {
    const { error } = await supabase
      .from('routes')
      .update({ is_active: !currentStatus })
      .eq('id', id)

    if (error) throw error
  }
}