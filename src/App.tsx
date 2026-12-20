import { useEffect, useState } from 'react';
import { PortfolioPage } from './pages/PortfolioPage';
import { AdminCrmPage } from './pages/AdminCrmPage';
import { TestimonialSubmitPage } from './pages/TestimonialSubmitPage';
import { ComplaintSubmitPage } from './pages/ComplaintSubmitPage';

interface RouteState {
  path: '/' | '/admin' | '/admin/complaints' | '/testimoni' | '/komplain';
  orderId: string;
}

function resolveRoute(): RouteState {
  if (typeof window === 'undefined') {
    return { path: '/', orderId: '' };
  }
  const pathname = window.location.pathname;
  if (pathname.startsWith('/admin/complaints')) {
    return { path: '/admin/complaints', orderId: '' };
  }
  if (pathname.startsWith('/admin')) {
    return { path: '/admin', orderId: '' };
  }
  if (pathname.startsWith('/testimoni')) {
    const params = new URLSearchParams(window.location.search);
    return { path: '/testimoni', orderId: params.get('id') ?? '' };
  }
  if (pathname.startsWith('/komplain')) {
    return { path: '/komplain', orderId: '' };
  }
  return { path: '/', orderId: '' };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(resolveRoute);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(resolveRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (target: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', target);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setRoute(resolveRoute());
  };

  if (route.path === '/admin/complaints') {
    return <AdminCrmPage initialSection="complaints" onNavigate={navigate} />;
  }

  if (route.path === '/admin') {
    return <AdminCrmPage initialSection="metrics" onNavigate={navigate} />;
  }

  if (route.path === '/testimoni') {
    return <TestimonialSubmitPage orderTokenId={route.orderId} onNavigate={navigate} />;
  }

  if (route.path === '/komplain') {
    return <ComplaintSubmitPage onNavigate={navigate} />;
  }

  return <PortfolioPage onNavigate={navigate} />;
}
