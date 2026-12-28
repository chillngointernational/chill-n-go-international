import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Join from './pages/Join'
import ResetPassword from './pages/ResetPassword'
import SellerSignup from './pages/SellerSignup'
import MiTienda from './pages/MiTienda'
import MisProductos from './pages/MisProductos'
import MisVentas from './pages/MisVentas'
import MiDirecciones from './pages/MiDirecciones'
import AdminShell from './components/AdminShell'
import StorePage from './pages/StorePage'
import ProductPage from './pages/ProductPage'
import Checkout from './pages/Checkout'
import PostScreen from './pages/PostScreen'
import SobreNosotros from './pages/info/SobreNosotros'
import ComoFunciona from './pages/info/ComoFunciona'
import PreguntasFrecuentes from './pages/info/PreguntasFrecuentes'
import ComoSerVendedor from './pages/info/ComoSerVendedor'
import RequisitosVendedor from './pages/info/RequisitosVendedor'
import Terminos from './pages/info/Terminos'
import Privacidad from './pages/info/Privacidad'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import Footer from './components/Footer'
import ErrorBoundary from './components/ErrorBoundary'
import MuyPronto from './components/MuyPronto'

// Layout de páginas WEB públicas: contenido + footer del sitio.
// NO envuelve /app/* (AppShell) -> el footer nunca entra en la app interna tipo TikTok.
function PublicLayout() {
  return (<><Outlet /><Footer /></>)
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Landing />} />
          {/* Páginas WEB públicas con footer del sitio (tema oscuro). La landing integra su
              propio footer en tema claro, por eso queda fuera de este layout. */}
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/join" element={<MuyPronto id="join"><Join /></MuyPronto>} />
            <Route path="/reset-password" element={<ResetPassword />} />
            {/* A donde lleva el botón del correo de invitación (puerta CNG+ de la Matrix). */}
            <Route path="/crear-contrasena" element={<ResetPassword nueva />} />
            {/* Onboarding público de vendedor (sin invitación ni membresía; fuera del muro). */}
            <Route path="/vender" element={<MuyPronto id="vender"><SellerSignup /></MuyPronto>} />
            {/* Página pública de tienda (solo tiendas 'active'; no requiere login ni membresía). */}
            <Route path="/tienda/:slug" element={<MuyPronto id="tienda"><StorePage /></MuyPronto>} />
            {/* Página pública de detalle de producto (solo listings 'active'; sin login ni membresía). */}
            <Route path="/producto/:id" element={<MuyPronto id="producto"><ProductPage /></MuyPronto>} />
            <Route path="/post/:id" element={<MuyPronto id="post"><PostScreen /></MuyPronto>} />
            {/* Páginas informativas del sitio (contenido aprobado). */}
            <Route path="/sobre-nosotros" element={<SobreNosotros />} />
            <Route path="/como-funciona" element={<ComoFunciona />} />
            <Route path="/preguntas-frecuentes" element={<PreguntasFrecuentes />} />
            <Route path="/como-ser-vendedor" element={<ComoSerVendedor />} />
            <Route path="/requisitos-vendedor" element={<RequisitosVendedor />} />
            {/* Páginas legales (versión preliminar, revisión legal posterior). */}
            <Route path="/terminos" element={<Terminos />} />
            <Route path="/privacidad" element={<Privacidad />} />
          </Route>
          <Route path="/dashboard" element={<ProtectedRoute><Navigate to="/app/profile" replace /></ProtectedRoute>} />
          {/* Mi Tienda (vendedor): ruta independiente, solo login (NO muro de membresía; vender no la requiere). */}
          <Route path="/mi-tienda" element={<ProtectedRoute><MuyPronto id="mi-tienda"><MiTienda /></MuyPronto></ProtectedRoute>} />
          {/* Gestión de productos del vendedor (solo login; la propiedad la gatea la RLS + el RPC). */}
          <Route path="/mi-tienda/productos" element={<ProtectedRoute><MuyPronto id="mi-tienda"><MisProductos /></MuyPronto></ProtectedRoute>} />
          {/* Ventas del vendedor: ver pedidos + marcar enviado (RLS owner-only; escribe vía edge cng-mark-shipped). */}
          <Route path="/mi-tienda/ventas" element={<ProtectedRoute><MuyPronto id="mi-tienda"><MisVentas /></MuyPronto></ProtectedRoute>} />
          {/* Direcciones de origen del vendedor (E-2; RLS owner-only; cada producto elige una). */}
          <Route path="/mi-tienda/direcciones" element={<ProtectedRoute><MuyPronto id="mi-tienda"><MiDirecciones /></MuyPronto></ProtectedRoute>} />
          {/* Checkout (E-4): destino + cotización de envío + resumen (sin cobrar; el pago es E-5). */}
          <Route path="/checkout" element={<ProtectedRoute><MuyPronto id="checkout"><Checkout /></MuyPronto></ProtectedRoute>} />
          {/* Panel admin: ruta independiente, solo login + guard de experiencia (cng_is_admin) dentro del shell.
              La seguridad real vive en el server (edge function + RPC) y el blindaje de stores. */}
          <Route path="/admin" element={<ProtectedRoute><MuyPronto id="admin"><AdminShell /></MuyPronto></ProtectedRoute>} />
          {/* Paso 1: el shell del marketplace es público; AppShell protege las pantallas de interacción */}
          <Route path="/app" element={<AppShell />}>
            <Route index element={<Navigate to="/app/feed" replace />} />
            <Route path="feed" element={null} />
            <Route path="explore" element={null} />
            <Route path="create" element={null} />
            <Route path="messages" element={null} />
            <Route path="profile" element={null} />
            <Route path="travel" element={null} />
            <Route path="realestate" element={null} />
            <Route path="nutrition" element={null} />
            <Route path="store-local" element={null} />
            <Route path="store" element={null} />
            <Route path="network" element={null} />
            <Route path="chat/:conversationId" element={null} />
            <Route path="*" element={<Navigate to="/app/feed" replace />} />
          </Route>
          {/* Catch-all raíz: cualquier URL desconocida va a la landing (nunca pantalla negra). */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  )
}