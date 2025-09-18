import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, TrendingUp, DollarSign, Truck, BarChart3, PieChart, Calendar, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface DashboardData {
  totalDrivers: number;
  totalWeight: number;
  totalRevenue: number;
  totalAdvances: number;
  netTotal: number;
  paidCount: number;
  unpaidCount: number;
  momDriversPct: number;
  momWeightPct: number;
  momRevenuePct: number;
  momAdvancesPct: number;
  momNetPct: number;
  recentDrivers: Array<{
    name: string;
    weight: number;
    revenue: number;
    date: string;
  }>;
  monthlyData: Array<{
    month: string;
    weight: number;
    revenue: number;
  }>;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { language, direction } = useLanguage();
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    totalDrivers: 0,
    totalWeight: 0,
    totalRevenue: 0,
    totalAdvances: 0,
    netTotal: 0,
    paidCount: 0,
    unpaidCount: 0,
    momDriversPct: 0,
    momWeightPct: 0,
    momRevenuePct: 0,
    momAdvancesPct: 0,
    momNetPct: 0,
    recentDrivers: [],
    monthlyData: []
  });

  useEffect(() => {
    const parseDrivers = (): Array<{ name: string; weight: number; total: number; advance: number; net: number; time: string; paid?: boolean } > => {
      try {
        const raw = localStorage.getItem('driversData');
        if (!raw) return [];
        const data = JSON.parse(raw) as any[];
        return data.map((d: any) => ({
          name: d.name,
          weight: Number(d.weight) || 0,
          total: Number(d.total) || 0,
          advance: Number(d.advance) || 0,
          net: Number(d.net) || 0,
          time: String(d.time || ''),
          paid: Boolean(d.paid)
        }));
      } catch {
        return [];
      }
    };

    const formatMonth = (isoDate: string): string => {
      // Expecting YYYY-MM-DD ...; fallback to current month if invalid
      const monthNum = (() => {
        const m = isoDate?.slice(5, 7);
        const n = Number(m);
        return isNaN(n) ? new Date().getMonth() + 1 : n;
      })();
      const arMonths = [
        'يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'
      ];
      return arMonths[Math.max(1, Math.min(12, monthNum)) - 1];
    };

    const buildDashboard = () => {
      const drivers = parseDrivers();
      const totalDrivers = drivers.length;
      const totalWeight = drivers.reduce((s, d) => s + d.weight, 0);
      const totalRevenue = drivers.reduce((s, d) => s + d.total, 0);
      const totalAdvances = drivers.reduce((s, d) => s + d.advance, 0);
      const netTotal = drivers.reduce((s, d) => s + d.net, 0);
      const paidCount = drivers.reduce((s, d) => s + (d.paid ? 1 : 0), 0);
      const unpaidCount = Math.max(0, drivers.length - paidCount);

      const recentDrivers = drivers
        .slice()
        .sort((a, b) => (b.time || '').localeCompare(a.time || ''))
        .slice(0, 5)
        .map(d => ({ name: d.name, weight: d.weight, revenue: d.total, date: (d.time || '').slice(0, 10) }));

      // Aggregate per month by time prefix (YYYY-MM)
      const monthMap = new Map<string, { weight: number; revenue: number }>();
      const countMap = new Map<string, number>();
      const advancesMap = new Map<string, number>();
      const netMap = new Map<string, number>();
      drivers.forEach(d => {
        const key = (d.time || '').slice(0, 7); // YYYY-MM
        if (!key) return;
        const agg = monthMap.get(key) || { weight: 0, revenue: 0 };
        agg.weight += d.weight;
        agg.revenue += d.total;
        monthMap.set(key, agg);
        countMap.set(key, (countMap.get(key) || 0) + 1);
        advancesMap.set(key, (advancesMap.get(key) || 0) + (d.advance || 0));
        netMap.set(key, (netMap.get(key) || 0) + (d.net || 0));
      });
      // Sort by month key
      const monthlyData = Array.from(monthMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([ym, v]) => ({ month: formatMonth(ym + '-01'), weight: v.weight, revenue: v.revenue }));

      // Compute MoM percentages (current month vs previous month)
      const monthKeys = Array.from(new Set([...countMap.keys(), ...monthMap.keys(), ...advancesMap.keys(), ...netMap.keys()])).sort();
      const currentKey = monthKeys[monthKeys.length - 1] || '';
      const prevKey = monthKeys[monthKeys.length - 2] || '';
      const pct = (curr: number, prev: number) => {
        if (!prev || !curr) return 0;
        const v = Math.round(((curr - prev) / prev) * 100);
        if (!isFinite(v)) return 0;
        return v;
      };
      const momDriversPct = pct(countMap.get(currentKey) || 0, countMap.get(prevKey) || 0);
      const momWeightPct = pct(monthMap.get(currentKey)?.weight || 0, monthMap.get(prevKey)?.weight || 0);
      const momRevenuePct = pct(monthMap.get(currentKey)?.revenue || 0, monthMap.get(prevKey)?.revenue || 0);
      const momAdvancesPct = pct(advancesMap.get(currentKey) || 0, advancesMap.get(prevKey) || 0);
      const momNetPct = pct(netMap.get(currentKey) || 0, netMap.get(prevKey) || 0);

      setDashboardData({
        totalDrivers,
        totalWeight,
        totalRevenue,
        totalAdvances,
        netTotal,
        paidCount,
        unpaidCount,
        momDriversPct,
        momWeightPct,
        momRevenuePct,
        momAdvancesPct,
        momNetPct,
        recentDrivers,
        monthlyData,
      });
    };

    buildDashboard();

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'driversData') buildDashboard();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const lineChartData = {
    labels: dashboardData.monthlyData.map(item => item.month),
    datasets: [
      {
        label: 'الإيرادات الشهرية',
        data: dashboardData.monthlyData.map(item => item.revenue),
        borderColor: 'hsl(217 91% 60%)',
        backgroundColor: 'hsl(217 91% 60% / 0.1)',
        tension: 0.4,
        fill: true,
      }
    ]
  };

  const barChartData = {
    labels: dashboardData.monthlyData.map(item => item.month),
    datasets: [
      {
        label: 'الوزن (طن)',
        data: dashboardData.monthlyData.map(item => item.weight),
        backgroundColor: 'hsl(142 71% 45% / 0.8)',
        borderColor: 'hsl(142 71% 45%)',
        borderWidth: 2,
      }
    ]
  };

  const totalPayStates = Math.max(0, dashboardData.paidCount + dashboardData.unpaidCount);
  const paidPct = totalPayStates ? Math.round((dashboardData.paidCount / totalPayStates) * 100) : 0;
  const unpaidPct = totalPayStates ? Math.round((dashboardData.unpaidCount / totalPayStates) * 100) : 0;

  const doughnutData = {
    labels: [
      `${language === 'ar' ? 'مدفوع' : 'Paid'} (${paidPct}%)`,
      `${language === 'ar' ? 'غير مدفوع' : 'Unpaid'} (${unpaidPct}%)`,
    ],
    datasets: [
      {
        data: [paidPct, unpaidPct],
        backgroundColor: [
          'hsl(142 71% 45%)', // paid
          'hsl(0 84% 60%)',   // unpaid
        ],
        borderWidth: 0,
      }
    ]
  };

  const openDriversSystem = () => {
    navigate('/drivers');
  };

  return (
    <div className="min-h-screen bg-gradient-background p-4 sm:p-6" dir={direction}>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4 animate-fade-in-up">
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            {language === 'ar' ? 'لوحة تحكم إدارة السائقين' : 'Drivers Management Dashboard'}
          </h1>
          <p className="text-muted-foreground text-lg">
            {language === 'ar' ? 'نظام متكامل لإدارة ومتابعة أداء السائقين والعمليات المالية' : 'A complete system to manage drivers and financial operations'}
          </p>
          
        </div>

        {/* Main CTA Button */}
        <div className="flex justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <Button 
            onClick={openDriversSystem}
            size="lg"
            className="bg-gradient-primary hover:opacity-90 text-white px-12 py-6 text-xl rounded-2xl shadow-glow hover:shadow-large transition-all duration-300 hover:scale-105"
          >
            <Users className="mr-3 h-6 w-6" />
            {language === 'ar' ? 'انتقل إلى نظام إدارة السائقين' : 'Go to Drivers System'}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="bg-gradient-card border-0 shadow-medium hover:shadow-large transition-all duration-300 hover:scale-105 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'إجمالي السائقين' : 'Total Drivers'}
              </CardTitle>
              <Users className="h-5 w-5 text-dashboard-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-dashboard-primary">
                {dashboardData.totalDrivers}
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData.momDriversPct >= 0 ? '+' : ''}{dashboardData.momDriversPct}% من الشهر الماضي
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-0 shadow-medium hover:shadow-large transition-all duration-300 hover:scale-105 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'إجمالي الوزن' : 'Total Weight'}
              </CardTitle>
              <Truck className="h-5 w-5 text-dashboard-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-dashboard-secondary">
                {dashboardData.totalWeight.toLocaleString()} طن
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData.momWeightPct >= 0 ? '+' : ''}{dashboardData.momWeightPct}% من الشهر الماضي
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-0 shadow-medium hover:shadow-large transition-all duration-300 hover:scale-105 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'}
              </CardTitle>
              <DollarSign className="h-5 w-5 text-dashboard-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-dashboard-accent">
                {dashboardData.totalRevenue.toLocaleString()} ريال
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData.momRevenuePct >= 0 ? '+' : ''}{dashboardData.momRevenuePct}% من الشهر الماضي
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-0 shadow-medium hover:shadow-large transition-all duration-300 hover:scale-105 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'السلف المدفوعة' : 'Advances Paid'}
              </CardTitle>
              <TrendingUp className="h-5 w-5 text-dashboard-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-dashboard-warning">
                {dashboardData.totalAdvances.toLocaleString()} ريال
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData.momAdvancesPct >= 0 ? '+' : ''}{dashboardData.momAdvancesPct}% من الشهر الماضي
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-0 shadow-medium hover:shadow-large transition-all duration-300 hover:scale-105 animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'الصافي' : 'Net'}
              </CardTitle>
              <BarChart3 className="h-5 w-5 text-dashboard-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-dashboard-success">
                {dashboardData.netTotal.toLocaleString()} ريال
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData.momNetPct >= 0 ? '+' : ''}{dashboardData.momNetPct}% من الشهر الماضي
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gradient-card border-0 shadow-medium animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-dashboard-primary" />
                {language === 'ar' ? 'الإيرادات الشهرية' : 'Monthly Revenue'}
              </CardTitle>
              <CardDescription>
                {language === 'ar' ? 'تطور الإيرادات خلال الأشهر الستة الماضية' : 'Revenue over the last 6 months'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <Line data={lineChartData} options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: { color: 'hsl(220 14% 96%)' },
                    },
                    x: {
                      grid: { color: 'hsl(220 14% 96%)' },
                    }
                  }
                }} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-0 shadow-medium animate-fade-in-up" style={{ animationDelay: '0.9s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-dashboard-secondary" />
                {language === 'ar' ? 'الأوزان الشهرية' : 'Monthly Weights'}
              </CardTitle>
              <CardDescription>
                {language === 'ar' ? 'إجمالي الأوزان المحملة شهرياً (بالطن)' : 'Total loaded weights per month (tons)'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <Bar data={barChartData} options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: { color: 'hsl(220 14% 96%)' },
                    },
                    x: {
                      grid: { color: 'hsl(220 14% 96%)' },
                    }
                  }
                }} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Financial Distribution */}
          <Card className="bg-gradient-card border-0 shadow-medium animate-fade-in-up" style={{ animationDelay: '1s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-dashboard-accent" />
                {language === 'ar' ? 'حالة المدفوع/غير المدفوع' : 'Paid vs Unpaid'}
              </CardTitle>
              <CardDescription>
                {language === 'ar' ? 'عدد السجلات المدفوعة مقابل غير المدفوعة' : 'Count of paid vs unpaid records'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <Doughnut data={doughnutData} options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        padding: 20,
                        usePointStyle: true,
                      }
                    }
                  }
                }} />
              </div>
            </CardContent>
          </Card>

          {/* Recent Drivers */}
          <Card className="lg:col-span-2 bg-gradient-card border-0 shadow-medium animate-fade-in-up" style={{ animationDelay: '1.1s' }}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-dashboard-primary" />
                {language === 'ar' ? 'أحدث العمليات' : 'Recent Operations'}
                </CardTitle>
                <CardDescription>
                  {language === 'ar' ? 'السائقين الذين قاموا بعمليات حديثة' : 'Drivers with recent operations'}
                </CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'تصدير' : 'Export'}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.recentDrivers.map((driver, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                    <div className="flex items-center space-x-4 space-x-reverse">
                      <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold">
                        {driver.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{driver.name}</p>
                        <p className="text-sm text-muted-foreground">{driver.date}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-dashboard-secondary">{driver.weight} طن</p>
                      <p className="text-sm text-dashboard-accent">{driver.revenue.toLocaleString()} ريال</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;