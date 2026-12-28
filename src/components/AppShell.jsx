import { useRef, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useLocation, useNavigate, Navigate, Link } from 'react-router-dom'
import { C, FONT, Icon, GRADIENT, GLASS_NAV, useDesktop } from '../stitch'
import FeedScreen from '../pages/app/FeedScreen'
import MarketplaceScreen from '../pages/app/MarketplaceScreen'
import CreateScreen from '../pages/app/CreateScreen'
import MessagesScreen from '../pages/app/MessagesScreen'
import ProfileScreen from '../pages/app/ProfileScreen'
import ChatScreen from '../pages/app/ChatScreen'
import NetworkScreen from '../pages/app/NetworkScreen'
import ActivateScreen from '../pages/app/ActivateScreen'
import { isFullyActive } from '../utils/memberStatus'
import { MURO_DE_PAGO, muyPronto } from '../lib/muyPronto'
import MuyPronto from './MuyPronto'
import SinPuerta from './SinPuerta'

const TABS = [
    { id: 'feed', icon: 'home', label: 'Feed' },
    { id: 'messages', icon: 'chat_bubble', label: 'Messages' },
    { id: 'create', icon: 'add', label: 'Create', special: true },
    { id: 'explore', icon: 'storefront', label: 'GoShop' },
    { id: 'profile', icon: 'person', label: 'Profile' },
]

const MAIN_SCREENS = ['feed', 'explore', 'create', 'messages', 'profile']
const SUB_SCREENS = ['network']

// El marketplace unificado (GoShop, /app/explore) está abierto a visitantes anónimos,
// junto con el feed. El resto (mensajería, perfil, red, chat, crear) requiere sesión.
const PUBLIC_SCREENS = ['explore']

// 1d: las verticales se colapsaron en GoShop. Las rutas viejas redirigen a la
// vista única con el LOB pre-aplicado como filtro (sin pantalla negra).
const LEGACY_LOB_REDIRECT = {
    store: 'store',
    'store-local': 'store_local',
    travel: 'travel',
    nutrition: 'nutrition',
    realestate: 'real_estate',
}

function AuthGate({ onExplore }) {
    return (
        <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 32, gap: 16, background: C.bg }}>
            <Icon name="lock" size={40} style={{ color: C.primary }} />
            <h2 style={{ fontFamily: FONT.headline, color: C.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Inicia sesión para continuar</h2>
            <p style={{ color: C.textFaint, fontSize: 14, maxWidth: 300, lineHeight: 1.5, margin: 0 }}>Esta sección es solo para socios.{muyPronto('explore') ? '' : ' Puedes explorar el marketplace sin cuenta.'}</p>
            <Link to="/login" style={{ background: GRADIENT.primary, color: '#fff', textDecoration: 'none', borderRadius: 10, padding: '12px 28px', fontWeight: 700, fontSize: 14, fontFamily: FONT.body }}>Iniciar sesión</Link>
            {!muyPronto('explore') && <button onClick={onExplore} style={{ background: 'transparent', border: '1px solid ' + C.textFaint, color: C.textDim, borderRadius: 10, padding: '11px 24px', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: FONT.body }}>Explorar el marketplace</button>}
        </div>
    )
}

export default function AppShell() {
    const location = useLocation()
    const navigate = useNavigate()
    const scrollRef = useRef(null)
    const isDesktop = useDesktop()
    const { user, member, puerta, loading } = useAuth()
    const [unreadCount, setUnreadCount] = useState(0)

    useEffect(() => {
        if (!user || muyPronto('messages')) return
        const fetchUnread = async () => {
            const { data } = await supabase
                .from('cng_conversation_members')
                .select('unread_count')
                .eq('user_id', user.id)
                .gt('unread_count', 0)
            const total = (data || []).reduce((sum, r) => sum + (r.unread_count || 0), 0)
            setUnreadCount(total)
        }
        fetchUnread()
        const interval = setInterval(fetchUnread, 5000)
        return () => clearInterval(interval)
    }, [user])

    // Parse current screen from URL
    const pathParts = location.pathname.replace('/app/', '').replace('/app', '').split('/')
    const currentScreen = pathParts[0] || 'feed'
    const chatConversationId = currentScreen === 'chat' ? pathParts[1] : null

    const isSubScreen = SUB_SCREENS.includes(currentScreen)
    const isChat = !!chatConversationId
    const activeTab = (!isSubScreen && !isChat) ? currentScreen : null
    // El muro de activación/pago se renderiza dentro del contenedor de scroll. NO debe heredar el
    // modo "feed fullscreen" (overflow hidden) o el formulario de pago no se puede scrollear en
    // móvil. Tampoco mostramos la barra inferior en el muro: checkout enfocado.
    const walledForPending = isChat || !PUBLIC_SCREENS.includes(currentScreen)
    const isWalled = MURO_DE_PAGO && !loading && !!user && !isFullyActive(member) && walledForPending
    const isFs = currentScreen === 'feed' && !muyPronto('feed') && !isSubScreen && !isChat && !isWalled
    const showNav = !isSubScreen && !isChat && !isWalled

    const nav = (screen) => {
        navigate('/app/' + screen)
        if (scrollRef.current) scrollRef.current.scrollTop = 0
    }

    const navSub = (screen) => {
        navigate('/app/' + screen)
        if (scrollRef.current) scrollRef.current.scrollTop = 0
    }

    const goBack = () => {
        navigate(-1)
    }

    const openChat = (conversationId) => {
        navigate('/app/chat/' + conversationId)
    }

    const renderContent = () => {
        // Rutas viejas de verticales -> GoShop unificado con el LOB pre-aplicado.
        const legacyLob = LEGACY_LOB_REDIRECT[currentScreen]
        if (legacyLob) return <Navigate to={`/app/explore?lob=${legacyLob}`} replace />

        // Aparador abierto: el FEED y el marketplace son visibles para ANÓNIMOS.
        // publicForAnon = lo que un visitante sin cuenta puede ver (feed + marketplace).
        // walledForPending = lo que un usuario logueado-sin-activar ve tras el muro de activación
        //   (todo menos el marketplace; el feed SÍ los manda al muro para empujar la activación).
        const publicForAnon = !isChat && (currentScreen === 'feed' || PUBLIC_SCREENS.includes(currentScreen))
        // walledForPending se calcula a nivel de componente (ver arriba) y se reutiliza aquí.

        // Con sesión pero sin la puerta CNG+ activa: no pasa.
        if (user && puerta && puerta !== 'si') return <SinPuerta />
        const pronto = isChat ? 'chat' : currentScreen
        if (muyPronto(pronto)) return <MuyPronto id={pronto} />

        // Mientras carga la sesión, esperar solo en pantallas que dependen del estado de auth.
        if ((loading || (user && !puerta)) && walledForPending) {
            return (
                <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.textFaint, fontFamily: FONT.body, fontSize: 14 }}>
                    Cargando...
                </div>
            )
        }
        // Anónimo: feed + marketplace abiertos; el resto (mensajería, perfil, crear, chat) pide sesión.
        if (!user && !publicForAnon) {
            return <AuthGate onExplore={() => nav('explore')} />
        }
        // Logueado pero sin activar -> muro de activación (1° verificar, 2° pagar).
        // El marketplace sigue accesible; el feed los lleva al muro (incentivo a activarse).
        // OJO: sin "member &&". Un logueado con member null (sin perfil o fetch fallido)
        // NO debe colarse a pantallas walled -> isFullyActive(null) es false = cerrado por defecto.
        // Hoy el muro está apagado (MURO_DE_PAGO en lib/muyPronto.js).
        if (MURO_DE_PAGO && user && !isFullyActive(member) && walledForPending) {
            return <ActivateScreen />
        }
        if (isChat) {
            return <ChatScreen conversationId={chatConversationId} onBack={goBack} />
        }
        switch (currentScreen) {
            case 'feed': return <FeedScreen />
            case 'explore': return <MarketplaceScreen isDesktop={isDesktop} />
            case 'create': return <CreateScreen onDone={() => nav('feed')} />
            case 'messages': return <MessagesScreen onOpenChat={openChat} />
            case 'profile': return <ProfileScreen onNavigate={navSub} />
            case 'network': return <NetworkScreen onBack={goBack} isDesktop={isDesktop} />
            default: return <FeedScreen />
        }
    }

    if (isDesktop) {
        return (
            <div style={{
                width: '100%',
                height: '100dvh',
                background: C.bg,
                overflow: 'hidden',
                fontFamily: FONT.body,
                color: C.text,
                display: 'flex',
            }}>
                {/* Desktop sidebar */}
                <nav style={{
                    width: 240,
                    flexShrink: 0,
                    height: '100%',
                    ...GLASS_NAV,
                    borderRight: '1px solid rgba(241,239,232,0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '32px 0',
                    zIndex: 100,
                }}>
                    <div style={{
                        padding: '0 28px 40px',
                        fontFamily: FONT.headline,
                        fontSize: 20,
                        fontWeight: 900,
                        letterSpacing: 4,
                        textTransform: 'uppercase',
                        background: 'linear-gradient(135deg, #68dbae, #1D9E75)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}>
                        CHILL N GO
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 12px' }}>
                        {TABS.map((t) => {
                            const isActive = activeTab === t.id
                            return (
                                <div
                                    key={t.id}
                                    onClick={() => nav(t.id)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 16,
                                        padding: '12px 16px',
                                        borderRadius: 12,
                                        cursor: 'pointer',
                                        background: isActive ? 'rgba(29,158,117,0.15)' : 'transparent',
                                        transition: 'all 0.2s',
                                    }}
                                >
                                    {t.special ? (
                                        <div style={{
                                            width: 32,
                                            height: 32,
                                            background: GRADIENT.primary,
                                            borderRadius: 8,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}>
                                            <Icon name="add" size={20} style={{ color: '#fff' }} />
                                        </div>
                                    ) : (
                                        <Icon
                                            name={t.icon}
                                            fill={isActive}
                                            size={24}
                                            style={{ color: isActive ? C.primaryBright : C.textFaint }}
                                        />
                                    )}
                                    <span style={{
                                        fontFamily: FONT.body,
                                        fontSize: 14,
                                        fontWeight: isActive ? 700 : 500,
                                        color: isActive ? C.primaryBright : C.textDim,
                                        letterSpacing: 1,
                                    }}>
                                        {t.label}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </nav>

                {/* Desktop main content */}
                <div ref={scrollRef} style={{
                    flex: 1,
                    minWidth: 0,
                    height: '100%',
                    overflowY: isFs ? 'hidden' : 'auto',
                    overflowX: 'hidden',
                    paddingTop: isFs ? 0 : 8,
                }}>
                    {renderContent()}
                </div>
            </div>
        )
    }

    // Mobile layout
    return (
        <div style={{
            width: '100%',
            maxWidth: 390,
            margin: '0 auto',
            height: '100dvh',
            minHeight: 844,
            background: C.bg,
            overflow: 'hidden',
            fontFamily: FONT.body,
            position: 'relative',
            boxShadow: '0 0 50px rgba(0,0,0,0.8)',
            color: C.text,
        }}>
            <div
                ref={scrollRef}
                style={{
                    height: '100%',
                    overflowY: isFs ? 'hidden' : 'auto',
                    overflowX: 'hidden',
                    paddingBottom: showNav ? 96 : 0,
                }}
            >
                {renderContent()}
            </div>

            {showNav && (
                <nav style={{
                    position: 'fixed',
                    bottom: 0,
                    left: '50%',
                    transform: 'translateX(-50%) translateZ(0)',
                    width: '100%',
                    maxWidth: 390,
                    height: 80,
                    ...GLASS_NAV,
                    borderTop: '1px solid rgba(241,239,232,0.1)',
                    display: 'flex',
                    justifyContent: 'space-around',
                    alignItems: 'center',
                    padding: '0 16px',
                    zIndex: 100,
                    borderRadius: '24px 24px 0 0',
                    boxShadow: '0 -10px 30px rgba(0,0,0,0.5)',
                    willChange: 'transform',
                    WebkitBackfaceVisibility: 'hidden',
                }}>
                    {TABS.map((t) =>
                        t.special ? (
                            <div
                                key={t.id}
                                role="button"
                                tabIndex={-1}
                                onClick={() => nav(t.id)}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    marginTop: -32,
                                    cursor: 'pointer',
                                    WebkitTapHighlightColor: 'transparent',
                                    userSelect: 'none',
                                }}
                            >
                                <div style={{
                                    width: 56,
                                    height: 56,
                                    background: GRADIENT.primary,
                                    borderRadius: 16,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 4px 20px rgba(29,158,117,0.3)',
                                    border: '4px solid #0D1117',
                                }}>
                                    <Icon name="add" size={28} style={{ color: '#fff' }} />
                                </div>
                                <span style={{
                                    fontSize: 10,
                                    color: C.textFaint,
                                    marginTop: 8,
                                    letterSpacing: 2,
                                    textTransform: 'uppercase',
                                    fontFamily: FONT.body,
                                }}>
                                    Create
                                </span>
                            </div>
                        ) : (
                            <div
                                key={t.id}
                                role="button"
                                tabIndex={-1}
                                onClick={() => nav(t.id)}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    color: activeTab === t.id ? C.primaryBright : C.textFaint,
                                    cursor: 'pointer',
                                    transform: activeTab === t.id ? 'scale(1.1)' : 'scale(1)',
                                    transition: 'all 0.2s',
                                    fontWeight: activeTab === t.id ? 700 : 400,
                                    WebkitTapHighlightColor: 'transparent',
                                    userSelect: 'none',
                                }}
                            >
                                <div style={{ position: 'relative' }}>
                                    <Icon name={t.icon} fill={activeTab === t.id} size={24} />
                                    {t.id === 'messages' && unreadCount > 0 && (
                                        <div style={{
                                            position: 'absolute',
                                            top: -4,
                                            right: -8,
                                            minWidth: 16,
                                            height: 16,
                                            borderRadius: 99,
                                            background: '#ff4444',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '0 4px',
                                            border: '2px solid #0D1117',
                                        }}>
                                            <span style={{ fontSize: 9, fontWeight: 700, color: '#fff', fontFamily: FONT.body }}>{unreadCount > 99 ? '99+' : unreadCount}</span>
                                        </div>
                                    )}
                                </div>
                                <span style={{
                                    fontSize: 10,
                                    letterSpacing: 2,
                                    textTransform: 'uppercase',
                                    marginTop: 4,
                                    fontFamily: FONT.body,
                                }}>
                                    {t.label}
                                </span>
                            </div>
                        )
                    )}
                </nav>
            )}
        </div>
    )
}