import React from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, BarChart3, PieChart, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ReportsPage: React.FC = () => {
  const { t } = useTranslation();

  const reports = [
    {
      id: 'inventory',
      title: 'Inventory Summary Report',
      description: 'Complete overview of all inventory items with stock levels',
      icon: BarChart3,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      id: 'lowstock',
      title: 'Low Stock Alert Report',
      description: 'Items that need to be reordered',
      icon: TrendingUp,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      id: 'category',
      title: 'Category Analysis',
      description: 'Distribution of items across categories',
      icon: PieChart,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      id: 'valuation',
      title: 'Inventory Valuation',
      description: 'Total value of inventory by warehouse',
      icon: FileText,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.reports')}</h1>
        <p className="text-muted-foreground mt-1">Generate and view inventory reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="card-interactive p-5 flex items-start gap-4"
          >
            <div className={`w-12 h-12 rounded-xl ${report.bgColor} flex items-center justify-center shrink-0`}>
              <report.icon className={`h-6 w-6 ${report.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold">{report.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {report.description}
              </p>
              <Button variant="outline" size="sm" className="mt-3">
                Generate Report
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsPage;
