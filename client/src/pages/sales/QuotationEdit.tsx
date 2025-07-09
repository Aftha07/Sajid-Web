import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Save } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

const quotationSchema = z.object({
  referenceId: z.string().min(1, "Reference ID is required"),
  description: z.string().optional(),
  customerId: z.string().min(1, "Customer is required"),
  issueDate: z.string().min(1, "Issue date is required"),
  dueDate: z.string().min(1, "Due date is required"),
  items: z.array(z.object({
    productService: z.string(),
    description: z.string(),
    qty: z.number(),
    unitPrice: z.number(),
    discountPercent: z.number(),
    vatPercent: z.number(),
    vatValue: z.number(),
    amount: z.number(),
  })),
  termsAndConditions: z.string().optional(),
  notes: z.string().optional(),
});

type QuotationFormData = z.infer<typeof quotationSchema>;

export default function QuotationEdit() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/sales/quotations/:id/edit");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const quotationId = params?.id;

  // Fetch quotation data
  const { data: quotation, isLoading } = useQuery({
    queryKey: [`/api/quotations/${quotationId}`],
    enabled: !!quotationId,
  });

  // Fetch customers
  const { data: customers = [] } = useQuery({
    queryKey: ["/api/customers"],
  });

  const updateQuotation = useMutation({
    mutationFn: async (data: QuotationFormData) => {
      const quotationData = {
        referenceId: data.referenceId,
        customerId: data.customerId,
        description: data.description || "",
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        items: data.items,
        subtotal: data.items.reduce((sum, item) => sum + (item.qty * item.unitPrice), 0).toFixed(2),
        discount: data.items.reduce((sum, item) => sum + (item.qty * item.unitPrice * item.discountPercent / 100), 0).toFixed(2),
        discountPercent: "0.00",
        vatAmount: data.items.reduce((sum, item) => sum + item.vatValue, 0).toFixed(2),
        vatPercent: "15.00",
        totalAmount: data.items.reduce((sum, item) => sum + item.amount, 0).toFixed(2),
        termsAndConditions: data.termsAndConditions || "",
        notes: data.notes || "",
      };
      
      const response = await apiRequest("PUT", `/api/quotations/${quotationId}`, quotationData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Quotation updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
      queryClient.invalidateQueries({ queryKey: [`/api/quotations/${quotationId}`] });
      setLocation("/sales/quotations");
    },
    onError: (error) => {
      console.error("Quotation update error:", error);
      toast({
        title: "Error",
        description: "Failed to update quotation",
        variant: "destructive",
      });
    },
  });

  const form = useForm<QuotationFormData>({
    resolver: zodResolver(quotationSchema),
    defaultValues: {
      referenceId: "",
      customerId: "",
      issueDate: "",
      dueDate: "",
      description: "",
      termsAndConditions: "",
      notes: "",
      items: [],
    },
  });

  // Update form when quotation data is loaded
  useEffect(() => {
    if (quotation) {
      form.reset({
        referenceId: quotation.referenceId,
        customerId: quotation.customerId,
        issueDate: quotation.issueDate.split('T')[0], // Convert to YYYY-MM-DD format
        dueDate: quotation.dueDate.split('T')[0], // Convert to YYYY-MM-DD format
        description: quotation.description || "",
        termsAndConditions: quotation.termsAndConditions || "",
        notes: quotation.notes || "",
        items: quotation.items || [],
      });
    }
  }, [quotation, form]);

  const onSubmit = async (data: QuotationFormData) => {
    updateQuotation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex-1 bg-gray-50 p-6">
        <div className="text-center">Loading quotation...</div>
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="flex-1 bg-gray-50 p-6">
        <div className="text-center">Quotation not found</div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/sales/quotations">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>{t('Sales')} / {t('Quotation')} / {t('Edit')}</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{quotation.referenceId}</h1>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              type="submit"
              form="quotation-edit-form"
              disabled={updateQuotation.isPending}
            >
              <Save className="w-4 h-4 mr-2" />
              {updateQuotation.isPending ? "Saving..." : t('Save')}
            </Button>
            <div className="text-right">
              <div className="text-3xl font-bold text-teal-600">VoM</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Quotation Details */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6 space-y-6">
                <form id="quotation-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
                  {/* Reference ID */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="referenceId">
                        {t('Reference ID')} <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="referenceId"
                        {...form.register("referenceId")}
                        className="mt-1"
                        disabled
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <Label htmlFor="description">{t('Description')} ({t('optional')})</Label>
                    <Textarea
                      id="description"
                      {...form.register("description")}
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  {/* Customer */}
                  <div>
                    <Label htmlFor="customerId">
                      {t('Customer')} <span className="text-red-500">*</span>
                    </Label>
                    <Select value={form.watch("customerId")} onValueChange={(value) => form.setValue("customerId", value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder={t('Please Select Customer')} />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.customerName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Issue Date and Due Date */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="issueDate">
                        {t('Issue Date')} <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="issueDate"
                        type="date"
                        {...form.register("issueDate")}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="dueDate">
                        {t('Due Date')} <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="dueDate"
                        type="date"
                        {...form.register("dueDate")}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {/* Terms and Conditions */}
                  <div>
                    <Label htmlFor="termsAndConditions">{t('Terms and Conditions')} ({t('optional')})</Label>
                    <Textarea
                      id="termsAndConditions"
                      {...form.register("termsAndConditions")}
                      className="mt-1"
                      rows={4}
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <Label htmlFor="notes">{t('Notes')} ({t('optional')})</Label>
                    <Textarea
                      id="notes"
                      {...form.register("notes")}
                      className="mt-1"
                      rows={4}
                    />
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Customer Details */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">{t('Customer Details')}</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">{t('Customer Name')}</Label>
                    <p className="text-sm text-gray-900 mt-1">
                      {customers.find(c => c.id === form.watch("customerId"))?.customerName || '-'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-700">{t('Phone')}</Label>
                    <p className="text-sm text-gray-900 mt-1">
                      {customers.find(c => c.id === form.watch("customerId"))?.phone || '-'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-700">{t('Email')}</Label>
                    <p className="text-sm text-gray-900 mt-1">
                      {customers.find(c => c.id === form.watch("customerId"))?.email || '-'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}