import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase' 
import LoadingForm from '../components/LoadingForm'
import UnloadingForm from '../components/UnloadingForm'
import DieselForm from '../components/DieselForm'

export default function EntryDashboard({ setPage }) {
  const user = JSON.parse(localStorage.getItem('entryUser'))
  const [tab, setTab] = useState('loading')
  const [isMobile, setIsMobile] = useState(false)
  const [masterData, setMasterData] = useState({ companies: [], drivers: [], vehicles: [], helpers: [] })

  useEffect(() => {
    const checkSize = () => setIsMobile(window.innerWidth < 768)
    checkSize()
    window.addEventListener('resize', checkSize)
    loadInitialData()
    return () => window.removeEventListener('resize', checkSize)
  }, [])

  const loadInitialData = async () => {
    const { data: co } = await supabase.from('companies').select('*').eq('is_active', true)
    const { data: dr } = await supabase.from('drivers').select('*').eq('is_active', true)
    const { data: ve } = await supabase.from('vehicles').select('*').eq('is_active', true)
    const { data: he } = await supabase.from('helpers').select('*').eq('is_active', true)
    setMasterData({ companies: co || [], drivers: dr || [], vehicles: ve || [], helpers: he || [] })
  }

  if (!user) { setPage('home'); return null; }

  const handleLogout = () => {
    localStorage.removeItem('entryUser')
    setPage('home')
  }

  return (
    <div style={layoutStyle(isMobile)}>
      <div style={sidebarStyle(isMobile)}>
        <div style={logoSectionStyle(isMobile)}>
          <div style={avatarStyle}>{user.name[0].toUpperCase()}</div>
          {!isMobile && (
            <div style={{ marginLeft: '12px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{user.name}</div>
              <div style={{ fontSize: '11px', color: '#888' }}>Entry Operator</div>
            </div>
          )}
        </div>
        <nav style={navLinksStyle(isMobile)}>
          <MenuItem id="loading" label="Loading" icon="🚛" tab={tab} setTab={setTab} isMobile={isMobile} />
          <MenuItem id="unloading" label="Unloading" icon="📦" tab={tab} setTab={setTab} isMobile={isMobile} />
          <MenuItem id="diesel" label="Diesel" icon="⛽" tab={tab} setTab={setTab} isMobile={isMobile} />
        </nav>
        <button onClick={handleLogout} style={logoutButtonStyle(isMobile)}>
          {isMobile ? 'Logout' : '🚪 Logout Session'}
        </button>
      </div>

      <div style={contentAreaStyle(isMobile)}>
        <header style={headerStyle}>
          <div>
            <h2 style={{ margin: 0, fontSize: '22px', color: '#1a1a1a' }}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)} Entry
            </h2>
            <p style={{ margin: '4px 0 0', color: '#666', fontSize: '14px' }}>Manage logs here.</p>
          </div>
          {!isMobile && <div style={dateBadgeStyle}>{new Date().toLocaleDateString()}</div>}
        </header>

        <main className="fade-in" style={formContainerStyle}>
          {tab === 'loading' && <LoadingForm {...masterData} color="#007bff" icon="🚛" />}
          {tab === 'unloading' && <UnloadingForm {...masterData} color="#28a745" icon="📦" />}
          {tab === 'diesel' && <DieselForm vehicles={masterData.vehicles} color="#ffc107" icon="⛽" />}
        </main>
      </div>
    </div>
  )
}

// ... Keep your existing styles (layoutStyle, sidebarStyle, etc.) here ...
const MenuItem = ({ id, label, icon, tab, setTab, isMobile }) => {
  const active = tab === id
  return (
    <div onClick={() => setTab(id)} style={{ padding: isMobile ? '10px' : '12px 15px', marginBottom: isMobile ? '0' : '8px', cursor: 'pointer', background: active ? 'linear-gradient(135deg, #cc0000 0%, #990000 100%)' : 'transparent', color: active ? 'white' : isMobile ? '#666' : '#bbb', borderRadius: '10px', display: 'flex', alignItems: 'center', transition: '0.2s all', flex: isMobile ? 1 : 'none', fontSize: isMobile ? '12px' : '15px', fontWeight: active ? '600' : '400' }}>
      <span style={{ marginRight: isMobile ? '4px' : '12px', fontSize: '18px' }}>{icon}</span>
      {label}
    </div>
  )
}

const layoutStyle = (isMobile) => ({ display: 'flex', flexDirection: isMobile ? 'column' : 'row', height: '100vh', background: '#f8f9fa', fontFamily: "'Inter', sans-serif" })
const sidebarStyle = (isMobile) => ({ width: isMobile ? '100%' : '240px', background: isMobile ? '#fff' : '#121212', color: isMobile ? 'black' : 'white', padding: '20px', display: 'flex', flexDirection: isMobile ? 'row' : 'column' })
const logoSectionStyle = (isMobile) => ({ display: 'flex', alignItems: 'center', marginBottom: isMobile ? '0' : '40px' })
const avatarStyle = { width: '35px', height: '35px', background: '#cc0000', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white' }
const navLinksStyle = (isMobile) => ({ display: 'flex', flexDirection: isMobile ? 'row' : 'column', flex: 1 })
const contentAreaStyle = (isMobile) => ({ flex: 1, padding: isMobile ? '15px' : '40px', overflowY: 'auto' })
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }
const dateBadgeStyle = { background: 'white', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', color: '#666' }
const formContainerStyle = { background: 'white', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 30px rgba(0,0,0,0.04)', maxWidth: '900px' }
const logoutButtonStyle = (isMobile) => ({ marginTop: isMobile ? '0' : 'auto', color: '#cc0000', background: 'none', border: 'none', cursor: 'pointer' })