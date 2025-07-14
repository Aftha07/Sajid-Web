import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Printer, Edit } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import type { ProformaInvoice } from "@shared/schema";

export function ProformaInvoiceView() {
  const { id } = useParams();
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();

  const { data: proformaInvoice, isLoading } = useQuery<ProformaInvoice>({
    queryKey: ['/api/proforma-invoices', id],
    enabled: !!id,
  });

  const handlePrint = async () => {
    try {
      const response = await fetch(`/api/proforma-invoices/${id}/print`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'application/pdf',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `proforma-invoice-${proformaInvoice?.referenceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: t('Success'),
        description: t('Proforma invoice downloaded successfully'),
      });
    } catch (error) {
      toast({
        title: t('Error'),
        description: t('Failed to download proforma invoice PDF'),
        variant: 'destructive',
      });
    }
  };

  const handleEdit = () => {
    window.location.href = `/sales/proforma-invoices/${id}/edit`;
  };

  const handleBack = () => {
    window.location.href = '/sales/proforma-invoices';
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
                <span>{t('View')}</span>
              </div>
              <h1 className="text-2xl font-semibold text-gray-900">
                {t('Proforma Invoice')} #{proformaInvoice.referenceId}
              </h1>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('Back')}
              </Button>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" />
                {t('Print')}
              </Button>
              <Button onClick={handleEdit}>
                <Edit className="w-4 h-4 mr-2" />
                {t('Edit')}
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">{t('Proforma Invoice Details')}</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  {t('Issue Date')}: {new Date(proformaInvoice.issueDate).toLocaleDateString()}
                </p>
              </div>
              <Badge variant="secondary">{t('Draft')}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">{t('Customer Information')}</h3>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm font-medium text-gray-500">{t('Customer ID')}:</span>
                    <p className="text-sm">{proformaInvoice.customerId}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">{t('Description')}:</span>
                    <p className="text-sm">{proformaInvoice.description}</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">{t('Financial Summary')}</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-500">{t('Subtotal')}:</span>
                    <span className="text-sm">${parseFloat(proformaInvoice.subtotal || '0').toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-500">{t('Discount')}:</span>
                    <span className="text-sm">${parseFloat(proformaInvoice.discount || '0').toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-500">{t('VAT Amount')}:</span>
                    <span className="text-sm">${parseFloat(proformaInvoice.vatAmount || '0').toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-base font-semibold text-gray-900">{t('Total Amount')}:</span>
                    <span className="text-base font-semibold">${parseFloat(proformaInvoice.totalAmount || '0').toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Items */}
            {proformaInvoice.items && proformaInvoice.items.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-900 mb-3">{t('Items')}</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">{t('Description')}</th>
                        <th className="text-center py-3 px-4 font-medium text-gray-900">{t('Quantity')}</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-900">{t('Unit Price')}</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-900">{t('Amount')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {proformaInvoice.items.map((item: any, index: number) => (
                        <tr key={index}>
                          <td className="py-3 px-4">{item.description || 'No description'}</td>
                          <td className="py-3 px-4 text-center">{item.quantity || 0}</td>
                          <td className="py-3 px-4 text-right">${(item.unitPrice || 0).toFixed(2)}</td>
                          <td className="py-3 px-4 text-right">${(item.amount || 0).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}