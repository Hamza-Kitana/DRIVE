import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit2, X, Save } from "lucide-react";
import { Driver } from "./DriverTable";
import { useLanguage } from "@/context/LanguageContext";

interface EditDriverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, name: string, weight: number, advance: number) => void;
  driver: Driver | null;
}

const EditDriverModal = ({ isOpen, onClose, onUpdate, driver }: EditDriverModalProps) => {
  const { language, direction } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    weight: "",
    advance: ""
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (driver) {
      setFormData({
        name: driver.name,
        weight: driver.weight.toString(),
        advance: driver.advance.toString()
      });
    }
  }, [driver]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!driver) return;
    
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
    
    onUpdate(driver.id, name, weight, advance);
    handleClose();
  };

  const handleClose = () => {
    setFormData({ name: "", weight: "", advance: "" });
    setError("");
    onClose();
  };

  if (!driver) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" dir={direction}>
        <DialogHeader className="space-y-3">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Edit2 className="h-6 w-6 text-dashboard-primary" />
            {language === 'ar' ? 'تعديل بيانات السائق' : 'Edit Driver'}
          </DialogTitle>
          <DialogDescription>
            {language === 'ar' ? 'قم بتعديل بيانات السائق:' : 'Edit driver:'} {driver.name}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="space-y-2">
            <Label htmlFor="editDriverName" className="text-right font-medium">
              {language === 'ar' ? 'اسم السائق' : 'Driver Name'} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="editDriverName"
              type="text"
              placeholder={language === 'ar' ? 'أدخل اسم السائق' : 'Enter driver name'}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="text-right"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="editWeight" className="text-right font-medium">
              {language === 'ar' ? 'الوزن (طن)' : 'Weight (t)'} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="editWeight"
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
            <Label htmlFor="editAdvance" className="text-right font-medium">
              {language === 'ar' ? 'السلفة (ريال)' : 'Advance (SAR)'}
            </Label>
            <Input
              id="editAdvance"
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
              <Save className="h-4 w-4 mr-2" />
              {language === 'ar' ? 'حفظ التعديلات' : 'Save changes'}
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

export default EditDriverModal;