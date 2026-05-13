import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Package,
  Tags,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  ArrowRight,
  FileText,
  Box,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInventoryStore } from '@/core/stores/inventoryStore';
import { useAuthStore } from '@/core/stores/authStore';

const DashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { items } = useInventoryStore();
  const { user } = useAuthStore();

  // Calculate stats
  const totalItems = items.length;
  const totalCategories = new Set(items.map((item) => item.category)).size;
  const lowStockItems = items.filter((item) => item.currentBalance <= item.reorderPoint).length;
  const totalValue = items.reduce((sum, item) => sum + item.initialCost * item.currentBalance, 0);

  const stats = [
    {
      id: 'total',
      label: t('dashboard.totalItems'),
      value: totalItems,
      icon: Package,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      id: 'categories',
      label: t('dashboard.totalCategories'),
      value: totalCategories,
      icon: Tags,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      id: 'lowStock',
      label: t('dashboard.lowStock'),
      value: lowStockItems,
      icon: AlertTriangle,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      id: 'value',
      label: t('dashboard.totalValue'),
      value: `$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
  ];

  const quickActions = [
    {
      id: 'addItem',
      label: t('nav.addItem'),
      path: '/items/add',
      icon: Plus,
    },
    {
      id: 'viewItems',
      label: t('nav.itemsList'),
      path: '/items',
      icon: Box,
    },
    {
      id: 'reports',
      label: t('nav.reports'),
      path: '/reports',
      icon: FileText,
    },
  ];

  const recentItems = items.slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          {t('dashboard.welcome')}, {user?.firstName || 'User'}!
        </h1>
        <p className="text-muted-foreground mt-1">{t('dashboard.inventoryOverview')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.id} className="card-elevated p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
            {stat.id === 'lowStock' && lowStockItems > 0 && (
              <div className="mt-3 flex items-center gap-1 text-xs text-warning">
                <TrendingDown className="h-3 w-3" />
                <span>Requires attention</span>
              </div>
            )}
            {stat.id === 'value' && (
              <div className="mt-3 flex items-center gap-1 text-xs text-success">
                <TrendingUp className="h-3 w-3" />
                <span>+12% from last month</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="card-elevated p-5">
          <h2 className="font-semibold text-lg mb-4">{t('dashboard.quickActions')}</h2>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Link key={action.id} to={action.path}>
                <Button
                  variant="ghost"
                  className="w-full justify-start h-12 hover:bg-primary/5 hover:text-primary"
                >
                  <action.icon className="h-5 w-5 me-3" />
                  {action.label}
                  <ArrowRight className="h-4 w-4 ms-auto rtl-flip" />
                </Button>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Items */}
        <div className="lg:col-span-2 card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">{t('dashboard.recentActivity')}</h2>
            <Link to="/items">
              <Button variant="ghost" size="sm" className="text-primary">
                {t('common.view')} {t('common.all')}
                <ArrowRight className="h-4 w-4 ms-1 rtl-flip" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {recentItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Package className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.itemName}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.intCode} • {t(`items.categories.${item.category}`)}
                  </p>
                </div>
                <div className="text-end shrink-0">
                  <p className="font-medium">{item.currentBalance}</p>
                  <p className="text-xs text-muted-foreground">
                    {t(`items.units.${item.unit}`)}
                  </p>
                </div>
                {item.currentBalance <= item.reorderPoint && (
                  <div className="badge-warning shrink-0">Low</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
