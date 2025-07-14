import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import type { ProformaInvoice } from "@shared/schema";

export function ProformaInvoiceEdit() {
  const { id } = useParams();
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();

  const { data: proformaInvoice, isLoading } = useQuery<ProformaInvoice>({
    queryKey: ['/api/proforma-invoices', id],
    enabled: !!id,
  });

  const handleBack = () => {
    window.location.href = '/sales/proforma-invoices';
  };

  const handleSave = () => {
    toast({
      title: t('Info'),
      description: t('Edit functionality is under development'),
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!proformaInvoice) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('Proforma Invoice Not Found')}</h2>
          <p className="text-gray-600 mb-4">{t('The proforma invoice you are looking for does not exist.')}</p>
          <Button onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('Back to List')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center text-sm text-gray-500 mb-2">
                <span className="text-teal-600">{t('Sales')}</span>
                <span className="mx-2">/</span>
                <span>{t('Proforma invoices')}</span>
                <span className="mx-2">/</span>
                <span>{t('Edit')}</span>
              </div>
              <h1 className="text-2xl font-semibold text-gray-900">
                {t('Edit Proforma Invoice')} #{proformaInvoice.referenceId}
              </h1>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('Back')}
              </Button>
              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                {t('Save')}
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="text-center py-12">
            <div className="text-6xl text-gray-300 mb-4">🚧</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('Edit Functionality')}</h2>
            <p className="text-gray-600 mb-6">
              {t('This feature is under development. You can view the proforma invoice details and print it from the list page.')}
            </p>
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{t('Current Data')}</h3>
                <div className="text-left space-y-2">
                  <div><strong>{t('Reference ID')}:</strong> {proformaInvoice.referenceId}</div>
                  <div><strong>{t('Customer ID')}:</strong> {proformaInvoice.customerId}</div>
                  <div><strong>{t('Issue Date')}:</strong> {new Date(proformaInvoice.issueDate).toLocaleDateString()}</div>
                  <div><strong>{t('Total Amount')}:</strong> ${parseFloat(proformaInvoice.totalAmount || '0').toFixed(2)}</div>
                </div>
              </div>
              <Button onClick={handleBack} variant="outline">
                {t('Return to List')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}