import { useMemo } from 'react';
import { FaChartLine, FaHandshakeAngle, FaHouse, FaMapLocationDot, FaStore, FaTicket } from 'react-icons/fa6';
import { useAuth } from '@/context/AuthContext';
import type { NavItem } from '@/components/Nav';
import { useLocale } from '@/context/LocaleContext';

export function useNavItems(): NavItem[] {
  const { user } = useAuth();
  const { t } = useLocale();

  return useMemo(() => {
    if (user.role === 'consumer') {
      return [
        { to: '/', label: t('navHome'), icon: <FaHouse /> },
        { to: '/consumer', label: t('navDiscover'), icon: <FaMapLocationDot /> },
        { to: '/impact', label: t('navImpact'), icon: <FaChartLine /> },
        { to: '/reservation/res_1001', label: t('navReservation'), icon: <FaTicket /> }, // Booking
      ];
    }
    if (user.role === 'restaurant') {
      return [
        { to: '/', label: t('navHome'), icon: <FaHouse /> },
        { to: '/restaurant', label: t('navRestaurant'), icon: <FaStore /> },
        { to: '/impact', label: t('navImpact'), icon: <FaChartLine /> },
      ];
    }
    return [
      { to: '/', label: t('navHome'), icon: <FaHouse /> },
      { to: '/ngo', label: t('navNgo'), icon: <FaHandshakeAngle /> },
      { to: '/impact', label: t('navImpact'), icon: <FaChartLine /> },
    ];
  }, [t, user.role]);
}

