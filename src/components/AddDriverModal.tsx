import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface AddDriverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string, weight: number, advance: number) => void;
}

const AddDriverModal = ({ isOpen, onClose, onAdd }: AddDriverModalProps) => {
  const { language, direction } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    weight: "",
    advance: "0"
  });
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const name = formData.name.trim();
    const weight = parseFloat(formData.weight);
    const advance = parseFloat(formData.advance) || 0;
    
    if (!name || isNaN(weight) || weight <= 0) {
      setError("يرجى إدخال جميع البيانات المطلوبة بشكل صحيح");
      return;
    }
    
    if (advance < 0) {
      setError("لا يمكن أن تكون السلفة أقل من صفر");
      return;
    }
    
    onAdd(name, weight, advance);
    handleClose();
  };

  const handleClose = () => {
    setFormData({ name: "", weight: "", advance: "0" });
    setError("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" dir={direction}>
        <DialogHeader className="space-y-3">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <UserPlus className="h-6 w-6 text-dashboard-primary" />
            {language === 'ar' ? 'إضافة سائق جديد' : 'Add New Driver'}
          </DialogTitle>
          <DialogDescription>
            {language === 'ar' ? 'أدخل بيانات السائق الجديد لإضافته إلى النظام' : 'Enter the new driver information to add to the system'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="space-y-2">
            <Label htmlFor="driverName" className="text-right font-medium">
              {language === 'ar' ? 'اسم السائق' : 'Driver Name'} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="driverName"
              type="text"
              placeholder={language === 'ar' ? 'أدخل اسم السائق' : 'Enter driver name'}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="text-right"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="weight" className="text-right font-medium">
              {language === 'ar' ? 'الوزن (طن)' : 'Weight (t)'} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="weight"
              type="number"
              placeholder={language === 'ar' ? 'أدخل الوزن بالطن' : 'Enter weight in tons'}
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              min="0"
              step="0.01"
              className="text-center"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="advance" className="text-right font-medium">
              {language === 'ar' ? 'السلفة (ريال)' : 'Advance (SAR)'}
            </Label>
            <Input
              id="advance"
              type="number"
              placeholder={language === 'ar' ? 'أدخل مبلغ السلفة' : 'Enter advance amount'}
              value={formData.advance}
              onChange={(e) => setFormData({ ...formData, advance: e.target.value })}
              min="0"
              step="0.01"
              className="text-center"
            />
          </div>
          
          {error && (
            <div className="text-destructive text-sm text-center bg-destructive/10 p-3 rounded-md">
              {error}
            </div>
          )}
          
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-gradient-primary hover:opacity-90 text-white"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              {language === 'ar' ? 'إضافة السائق' : 'Add Driver'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
            >
              <X className="h-4 w-4 mr-2" />
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddDriverModal;