import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, UserPlus, Download, Settings, Moon, Sun } from "lucide-react";
import DriverTable, { Driver } from "@/components/DriverTable";
import AddDriverModal from "@/components/AddDriverModal";
import EditDriverModal from "@/components/EditDriverModal";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";

const DriversManagement = () => {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [tonPrice, setTonPrice] = useState<number>(200);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { language, direction } = useLanguage();

  // Load data from localStorage
  useEffect(() => {
    const savedDrivers = localStorage.getItem('driversData');
    const savedTonPrice = localStorage.getItem('tonPrice');
    const savedDarkMode = localStorage.getItem('darkMode');
    const savedLanguage = localStorage.getItem('language');

    if (savedDrivers) {
      try {
        const parsedDrivers = JSON.parse(savedDrivers);
        setDrivers(parsedDrivers.map((d: any, index: number) => ({
          ...d,
          id: d.id || `driver-${index}-${Date.now()}`,
          weight: parseFloat(d.weight) || 0,
          total: parseFloat(d.total) || 0,
          advance: parseFloat(d.advance) || 0,
          net: parseFloat(d.net) || 0
        })));
      } catch (error) {
        console.error('Error parsing drivers data:', error);
      }
    }

    if (savedTonPrice) {
      setTonPrice(parseFloat(savedTonPrice));
    }

    if (savedDarkMode === 'true') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    // language persistence handled by LanguageProvider
  }, []);

  // Save data to localStorage
  const saveToStorage = (newDrivers: Driver[]) => {
    localStorage.setItem('driversData', JSON.stringify(newDrivers));
  };

  const getCurrentTimeString = () => {
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    return `${date} ${time}`;
  };

  const calculateDriverFinancials = (weight: number, advance: number) => {
    const total = weight * tonPrice;
    const net = total - advance;
    return { total, net };
  };

  const handleAddDriver = (name: string, weight: number, advance: number) => {
    const { total, net } = calculateDriverFinancials(weight, advance);
    
    const newDriver: Driver = {
      id: `driver-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      time: getCurrentTimeString(),
      name,
      weight,
      total,
      advance,
      net
    };

    const newDrivers = [newDriver, ...drivers];
    setDrivers(newDrivers);
    saveToStorage(newDrivers);
    
    toast.success(`تم إضافة السائق ${name} بنجاح`);
  };

  const handleEditDriver = (driver: Driver) => {
    setEditingDriver(driver);
    setIsEditModalOpen(true);
  };

  const handleUpdateDriver = (id: string, name: string, weight: number, advance: number) => {
    const { total, net } = calculateDriverFinancials(weight, advance);
    
    const newDrivers = drivers.map(driver =>
      driver.id === id
        ? { ...driver, name, weight, total, advance, net }
        : driver
    );
    
    setDrivers(newDrivers);
    saveToStorage(newDrivers);
    
    toast.success(`تم تحديث بيانات السائق ${name} بنجاح`);
  };

  const handleDeleteDriver = (id: string) => {
    const driverToDelete = drivers.find(d => d.id === id);
    const newDrivers = drivers.filter(driver => driver.id !== id);
    setDrivers(newDrivers);
    saveToStorage(newDrivers);
    
    if (driverToDelete) {
      toast.success(`تم حذف السائق ${driverToDelete.name} بنجاح`);
    }
  };

  const handleTonPriceChange = (newPrice: number) => {
    if (newPrice <= 0) return;
    
    setTonPrice(newPrice);
    localStorage.setItem('tonPrice', newPrice.toString());
    
    // Recalculate all drivers
    const updatedDrivers = drivers.map(driver => {
      const { total, net } = calculateDriverFinancials(driver.weight, driver.advance);
      return { ...driver, total, net };
    });
    
    setDrivers(updatedDrivers);
    saveToStorage(updatedDrivers);
    
    toast.success(`تم تحديث سعر الطن إلى ${newPrice} ريال`);
  };

  const handleDownloadExcel = () => {
    const headers = ['الوقت', 'اسم السائق', 'الوزن (طن)', 'المجموع', 'السلفة', 'الصافي'];
    const data = drivers.map(driver => [
      driver.time,
      driver.name,
      driver.weight.toString(),
      driver.total.toString(),
      driver.advance.toString(),
      driver.net.toString()
    ]);

    const now = new Date();
    const today = now.toISOString().split('T')[0];

    let csvContent = `\uFEFF`; // BOM for UTF-8
    csvContent += `"تاريخ التصدير: ${today}"\n\n`;
    csvContent += '================ جدول السائقين ================\n';
    csvContent += headers.join(',') + '\n';
    
    data.forEach(row => {
      csvContent += row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',') + '\n';
    });

    const totals = drivers.reduce((acc, driver) => ({
      weight: acc.weight + driver.weight,
      total: acc.total + driver.total,
      advance: acc.advance + driver.advance,
      net: acc.net + driver.net
    }), { weight: 0, total: 0, advance: 0, net: 0 });

    csvContent += '\n================ ملخص المجاميع ================\n';
    csvContent += 'مجموع الوزن (طن),مجموع المبالغ,مجموع السلف,مجموع الصافي\n';
    csvContent += `"${totals.weight.toFixed(2)}","${totals.total.toFixed(2)}","${totals.advance.toFixed(2)}","${totals.net.toFixed(2)}"\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `drivers_data_${today}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('تم تصدير البيانات بنجاح');
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('darkMode', (!isDarkMode).toString());
  };

  // language toggle handled via context

  return (
    <div className="min-h-screen bg-gradient-background p-4 sm:p-6" dir={direction}>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <Card className="bg-gradient-card border-0 shadow-medium">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 sm:gap-4">
                <Button
                  variant="outline"
                  onClick={() => navigate('/')}
                  className="hover:bg-dashboard-primary hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {language === 'ar' ? 'العودة للوحة التحكم' : 'Back to Dashboard'}
                </Button>
                <div>
                  <CardTitle className="text-xl sm:text-2xl bg-gradient-primary bg-clip-text text-transparent">
                    {language === 'ar' ? 'نظام إدارة السائقين' : 'Drivers Management System'}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {language === 'ar' 
                      ? 'إدارة شاملة لحسابات السائقين والعمليات المالية' 
                      : 'Comprehensive management of drivers accounts and financial operations'
                    }
                  </CardDescription>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleDarkMode}
                  className="hover:bg-dashboard-accent hover:text-white"
                >
                  {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <Card className="bg-gradient-card border-0 shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Settings className="h-5 w-5 text-dashboard-primary" />
                {language === 'ar' ? 'إعدادات السعر' : 'Price Settings'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Label htmlFor="tonPrice" className="text-sm font-medium">
                  {language === 'ar' ? 'سعر الطن (ريال):' : 'Ton Price (SAR):'}
                </Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="tonPrice"
                    type="number"
                    value={tonPrice}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      if (!isNaN(value) && value > 0) {
                        handleTonPriceChange(value);
                      }
                    }}
                    min="0"
                    step="0.01"
                    className="text-center font-bold text-dashboard-accent"
                  />
                  <span className="flex items-center text-sm text-muted-foreground">
                    {language === 'ar' ? 'ريال' : 'SAR'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-0 shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserPlus className="h-5 w-5 text-dashboard-success" />
                {language === 'ar' ? 'إضافة سائق' : 'Add Driver'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="w-full bg-gradient-primary hover:opacity-90 text-white"
                size="lg"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'إضافة سائق جديد' : 'Add New Driver'}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-0 shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Download className="h-5 w-5 text-dashboard-accent" />
                {language === 'ar' ? 'تصدير البيانات' : 'Export Data'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleDownloadExcel}
                variant="outline"
                className="w-full hover:bg-dashboard-accent hover:text-white"
                size="lg"
              >
                <Download className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'تصدير إكسل' : 'Export Excel'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Drivers Table */}
        <DriverTable
          drivers={drivers}
          onEditDriver={handleEditDriver}
          onDeleteDriver={handleDeleteDriver}
          tonPrice={tonPrice}
        />

        {/* Modals */}
        <AddDriverModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddDriver}
        />

        <EditDriverModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={handleUpdateDriver}
          driver={editingDriver}
        />
      </div>
    </div>
  );
};

export default DriversManagement;