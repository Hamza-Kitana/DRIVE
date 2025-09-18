import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Edit2, Trash2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export interface Driver {
  id: string;
  time: string;
  name: string;
  weight: number;
  total: number;
  advance: number;
  net: number;
}

interface DriverTableProps {
  drivers: Driver[];
  onEditDriver: (driver: Driver) => void;
  onDeleteDriver: (id: string) => void;
  tonPrice: number;
}

const DriverTable = ({ drivers, onEditDriver, onDeleteDriver, tonPrice }: DriverTableProps) => {
  const { language, direction } = useLanguage();
  const [filteredDrivers, setFilteredDrivers] = useState<Driver[]>(drivers);
  const [filters, setFilters] = useState({
    name: "",
    weight: "",
    advance: ""
  });

  useEffect(() => {
    setFilteredDrivers(drivers);
  }, [drivers]);

  const applyFilters = () => {
    let filtered = drivers.slice();
    
    if (filters.name.trim()) {
      filtered = filtered.filter(driver => 
        driver.name.includes(filters.name.trim())
      );
    }
    
    if (filters.weight && !isNaN(parseFloat(filters.weight))) {
      filtered = filtered.filter(driver => 
        driver.weight > parseFloat(filters.weight)
      );
    }
    
    if (filters.advance && !isNaN(parseFloat(filters.advance))) {
      filtered = filtered.filter(driver => 
        driver.advance > parseFloat(filters.advance)
      );
    }
    
    setFilteredDrivers(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [filters, drivers]);

  const calculateTotals = () => {
    return filteredDrivers.reduce((totals, driver) => ({
      weight: totals.weight + driver.weight,
      total: totals.total + driver.total,
      advance: totals.advance + driver.advance,
      net: totals.net + driver.net
    }), { weight: 0, total: 0, advance: 0, net: 0 });
  };

  const totals = calculateTotals();

  return (
    <div className="space-y-6" dir={direction}>
      {/* Filters */}
      <div className="flex flex-wrap gap-4 p-4 bg-gradient-card rounded-lg border shadow-soft">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-foreground min-w-fit">
            {language === 'ar' ? 'بحث باسم السائق:' : 'Search by name:'}
          </label>
          <Input
            type="text"
            placeholder={language === 'ar' ? 'اسم السائق' : 'Driver name'}
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="w-40"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-foreground min-w-fit">
            {language === 'ar' ? 'وزن أكبر من:' : 'Weight more than:'}
          </label>
          <Input
            type="number"
            placeholder={language === 'ar' ? 'مثلاً 20' : 'e.g. 20'}
            value={filters.weight}
            onChange={(e) => setFilters({ ...filters, weight: e.target.value })}
            className="w-32"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-foreground min-w-fit">
            {language === 'ar' ? 'سلفة أكبر من:' : 'Advance more than:'}
          </label>
          <Input
            type="number"
            placeholder={language === 'ar' ? 'مثلاً 50' : 'e.g. 50'}
            value={filters.advance}
            onChange={(e) => setFilters({ ...filters, advance: e.target.value })}
            className="w-32"
          />
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-gradient-card rounded-lg border shadow-medium overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gradient-primary hover:bg-gradient-primary">
              <TableHead className="text-white font-bold text-center">{language === 'ar' ? 'الوقت' : 'Time'}</TableHead>
              <TableHead className="text-white font-bold text-center">{language === 'ar' ? 'اسم السائق' : 'Driver Name'}</TableHead>
              <TableHead className="text-white font-bold text-center">{language === 'ar' ? 'الوزن (طن)' : 'Weight (t)'}</TableHead>
              <TableHead className="text-white font-bold text-center">{language === 'ar' ? 'المجموع' : 'Total'}</TableHead>
              <TableHead className="text-white font-bold text-center">{language === 'ar' ? 'السلفة' : 'Advance'}</TableHead>
              <TableHead className="text-white font-bold text-center">{language === 'ar' ? 'الصافي' : 'Net'}</TableHead>
              <TableHead className="text-white font-bold text-center">{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDrivers.map((driver) => (
              <TableRow key={driver.id} className="hover:bg-muted/50 transition-colors">
                <TableCell className="text-center font-mono text-sm">
                  {driver.time}
                </TableCell>
                <TableCell className="text-center font-medium">
                  {driver.name}
                </TableCell>
                <TableCell className="text-center">
                  <span className="font-bold text-dashboard-secondary">
                    {driver.weight} {language === 'ar' ? 'طن' : 't'}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <span className="font-bold text-dashboard-accent">
                    {driver.total.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <span className="font-bold text-dashboard-warning">
                    {driver.advance.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <span className="font-bold text-dashboard-success">
                    {driver.net.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex justify-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onEditDriver(driver)}
                      className="hover:bg-dashboard-primary hover:text-white transition-colors"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onDeleteDriver(driver.id)}
                      className="hover:bg-dashboard-danger hover:text-white transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredDrivers.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  {language === 'ar' ? 'لا توجد بيانات تطابق معايير البحث' : 'No data matches your filters'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Totals Table */}
      <div className="bg-gradient-secondary rounded-lg border shadow-medium overflow-hidden dark:bg-white">
        <Table>
          <TableHeader>
            <TableRow className="bg-gradient-secondary hover:bg-gradient-secondary dark:bg-white">
              <TableHead className="text-white font-bold text-center dark:text-black">{language === 'ar' ? 'مجموع الوزن' : 'Total Weight'}</TableHead>
              <TableHead className="text-white font-bold text-center dark:text-black">{language === 'ar' ? 'مجموع المبالغ' : 'Total Amounts'}</TableHead>
              <TableHead className="text-white font-bold text-center dark:text-black">{language === 'ar' ? 'مجموع السلف' : 'Total Advances'}</TableHead>
              <TableHead className="text-white font-bold text-center dark:text-black">{language === 'ar' ? 'مجموع الصافي' : 'Total Net'}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="hover:bg-secondary/10">
              <TableCell className="text-center font-bold text-lg text-dashboard-secondary dark:text-black">
                {totals.weight.toFixed(2)} {language === 'ar' ? 'طن' : 't'}
              </TableCell>
              <TableCell className="text-center font-bold text-lg text-dashboard-accent dark:text-black">
                {totals.total.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
              </TableCell>
              <TableCell className="text-center font-bold text-lg text-dashboard-warning dark:text-black">
                {totals.advance.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
              </TableCell>
              <TableCell className="text-center font-bold text-lg text-dashboard-success dark:text-black">
                {totals.net.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default DriverTable;